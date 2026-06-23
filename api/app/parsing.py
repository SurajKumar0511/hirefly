"""Resume ingestion — token-frugal (Phase A item 3).

Strategy (per the "spend as few tokens as possible" decision):
  1. Extract text deterministically (pypdf / python-docx) — zero tokens.
  2. Parse structure with regex + a skills vocab + section detection — zero tokens.
  3. ONE optional LLM refinement pass on the *cheap* model, with capped input,
     only to clean prose and recover what heuristics missed. Skipped entirely
     when no API key is set. No PDF/template generation here (that's Phase B).
"""
from __future__ import annotations

import io
import re

from . import schemas
from .llm import get_gateway

_EMAIL_RE = re.compile(r"[\w.+-]+@[\w-]+\.[\w.-]+")
_PHONE_RE = re.compile(r"(?:(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{2,4}\)?[\s-]?)\d{3,4}[\s-]?\d{3,4})")
_URL_RE = re.compile(r"https?://[^\s)]+|(?:www\.|linkedin\.com|github\.com)[^\s)]+")

_SKILL_VOCAB = [
    "Python", "JavaScript", "TypeScript", "React", "Next.js", "Node.js", "FastAPI",
    "Django", "Flask", "SQL", "PostgreSQL", "MySQL", "MongoDB", "Redis", "AWS", "GCP",
    "Azure", "Docker", "Kubernetes", "Git", "REST", "GraphQL", "CI/CD", "Java", "Go",
    "Rust", "C++", "Swift", "Kotlin", "Three.js", "TensorFlow", "PyTorch", "LLM",
    "Machine Learning", "Tailwind", "Figma", "Product", "Leadership",
]

_SECTION_HEADERS = {
    "experience": ["experience", "work history", "employment", "professional experience"],
    "education": ["education", "academic"],
    "skills": ["skills", "technical skills", "technologies", "competencies"],
    "projects": ["projects", "selected projects", "side projects"],
}

_MAX_LLM_CHARS = 8000  # cap LLM input to control token spend


def extract_text(filename: str, data: bytes) -> str:
    name = filename.lower()
    if name.endswith(".pdf"):
        from pypdf import PdfReader

        reader = PdfReader(io.BytesIO(data))
        return "\n".join((page.extract_text() or "") for page in reader.pages)
    if name.endswith(".docx"):
        import docx

        doc = docx.Document(io.BytesIO(data))
        return "\n".join(p.text for p in doc.paragraphs)
    if name.endswith(".txt"):
        return data.decode("utf-8", errors="ignore")
    raise ValueError("Unsupported file type. Upload a PDF, DOCX, or TXT resume.")


def _split_sections(text: str) -> dict[str, str]:
    """Bucket lines under detected section headers. Cheap and good-enough."""
    lines = [ln.rstrip() for ln in text.splitlines()]
    sections: dict[str, list[str]] = {"header": []}
    current = "header"
    for line in lines:
        stripped = line.strip().lower().rstrip(":")
        matched = next(
            (key for key, names in _SECTION_HEADERS.items()
             if stripped in names or any(stripped == n for n in names)),
            None,
        )
        if matched and len(line.strip()) < 40:
            current = matched
            sections.setdefault(current, [])
            continue
        sections.setdefault(current, []).append(line)
    return {k: "\n".join(v).strip() for k, v in sections.items()}


def deterministic_parse(text: str) -> schemas.ProfileUpdate:
    sections = _split_sections(text)
    header = sections.get("header", "")

    # Name: first non-empty header line that isn't contact info.
    name = ""
    for line in header.splitlines():
        s = line.strip()
        if s and not _EMAIL_RE.search(s) and not _URL_RE.search(s) and len(s) < 60:
            name = s
            break

    # Skills: token-aware vocab match (avoids "SQL" in "PostgreSQL", "Git" in "github").
    skills = [
        s for s in _SKILL_VOCAB
        if re.search(rf"(?<![A-Za-z0-9]){re.escape(s)}(?![A-Za-z0-9])", text, re.IGNORECASE)
    ]

    # Links
    links: list[schemas.Link] = []
    email = _EMAIL_RE.search(text)
    if email:
        links.append(schemas.Link(label="Email", url=f"mailto:{email.group(0)}"))
    for m in _URL_RE.findall(text):
        url = m if m.startswith("http") else f"https://{m}"
        label = "LinkedIn" if "linkedin" in url else "GitHub" if "github" in url else "Website"
        if not any(l.url == url for l in links):
            links.append(schemas.Link(label=label, url=url))

    # Experience: turn bullet-ish lines into one rough experience block.
    exp_text = sections.get("experience", "")
    experiences: list[schemas.Experience] = []
    if exp_text:
        bullets = [
            ln.strip(" •-\t") for ln in exp_text.splitlines()
            if len(ln.strip()) > 25
        ][:8]
        if bullets:
            experiences.append(schemas.Experience(
                role="(review)", company="(review)", start="", end="",
                highlights=bullets[:6],
            ))

    return schemas.ProfileUpdate(
        name=name,
        headline="",
        location="",
        about="",
        skills=skills,
        experiences=experiences,
        links=links,
    )


def gap_questions(profile: schemas.ProfileUpdate) -> list[str]:
    q: list[str] = []
    if not profile.headline:
        q.append("What headline best describes you (e.g. 'Senior Product Engineer')?")
    if not profile.location:
        q.append("Where are you based?")
    if not profile.about:
        q.append("Add a 2–3 sentence summary about yourself.")
    if any(e.role == "(review)" or e.company == "(review)" for e in profile.experiences):
        q.append("Confirm your job titles, companies, and dates — we extracted rough text.")
    if not profile.experiences:
        q.append("Add your work experience — we couldn't detect any.")
    return q


_REFINE_SYSTEM = """You clean up a resume parse. You are given raw resume text and a
rough JSON draft. Return ONLY valid JSON matching this shape, correcting roles/
companies/dates and writing crisp highlight bullets from the real text. Do not invent
facts. Keep it concise.
{"name":str,"headline":str,"location":str,"about":str,
 "skills":[str],
 "experiences":[{"role":str,"company":str,"start":str,"end":str,"highlights":[str]}],
 "education":[{"school":str,"degree":str,"field":str,"start":str,"end":str}],
 "projects":[{"name":str,"description":str,"tags":[str]}],
 "links":[{"label":str,"url":str}]}"""


def refine_with_llm(
    text: str, draft: schemas.ProfileUpdate
) -> schemas.ProfileUpdate:
    """Single cheap-model pass. Returns the draft unchanged if LLM disabled/fails."""
    data = get_gateway().complete_json(
        _REFINE_SYSTEM,
        f"RAW TEXT (truncated):\n{text[:_MAX_LLM_CHARS]}\n\nDRAFT JSON:\n{draft.model_dump_json()}",
        cheap=True,
        max_tokens=1500,
    )
    if not data:
        return draft
    try:
        # Preserve deterministic links if the model dropped them.
        merged = schemas.ProfileUpdate.model_validate(data)
        if not merged.links:
            merged.links = draft.links
        return merged
    except Exception:
        return draft


def parse_resume(filename: str, data: bytes) -> schemas.ParsedProfile:
    text = extract_text(filename, data)
    draft = deterministic_parse(text)
    refined = refine_with_llm(text, draft)
    return schemas.ParsedProfile(
        profile=refined,
        gap_questions=gap_questions(refined),
        source="resume",
    )
