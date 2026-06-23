"""LinkedIn import — the compliant approach (spec Pillar 1): the user uploads
their own LinkedIn data export (a ZIP of CSVs). We never scrape LinkedIn.

Entirely deterministic CSV parsing — zero tokens.
"""
from __future__ import annotations

import csv
import io
import zipfile

from . import schemas


def _read_csv(zf: zipfile.ZipFile, *candidates: str) -> list[dict]:
    """Find a CSV by any of its known filenames and return rows as dicts."""
    names = {n.lower(): n for n in zf.namelist()}
    for cand in candidates:
        key = cand.lower()
        match = next((orig for low, orig in names.items() if low.endswith(key)), None)
        if match:
            with zf.open(match) as fh:
                text = io.TextIOWrapper(fh, encoding="utf-8", errors="ignore")
                return list(csv.DictReader(text))
    return []


def _get(row: dict, *keys: str) -> str:
    for k in keys:
        for actual, val in row.items():
            if actual and actual.strip().lower() == k.lower():
                return (val or "").strip()
    return ""


def parse_linkedin_export(data: bytes) -> schemas.ParsedProfile:
    try:
        zf = zipfile.ZipFile(io.BytesIO(data))
    except zipfile.BadZipFile as exc:
        raise ValueError(
            "That doesn't look like a LinkedIn export ZIP. In LinkedIn: Settings → "
            "Data Privacy → Get a copy of your data → download the archive."
        ) from exc

    profile_rows = _read_csv(zf, "Profile.csv")
    p = profile_rows[0] if profile_rows else {}
    first = _get(p, "First Name")
    last = _get(p, "Last Name")
    name = f"{first} {last}".strip()

    positions = _read_csv(zf, "Positions.csv")
    experiences = [
        schemas.Experience(
            role=_get(r, "Title"),
            company=_get(r, "Company Name"),
            start=_get(r, "Started On"),
            end=_get(r, "Finished On") or "Present",
            highlights=[d for d in [_get(r, "Description")] if d],
        )
        for r in positions
    ]

    education = [
        schemas.Education(
            school=_get(r, "School Name"),
            degree=_get(r, "Degree Name"),
            field=_get(r, "Notes", "Field Of Study"),
            start=_get(r, "Start Date"),
            end=_get(r, "End Date"),
        )
        for r in _read_csv(zf, "Education.csv")
    ]

    skills = [_get(r, "Name") for r in _read_csv(zf, "Skills.csv") if _get(r, "Name")]

    links: list[schemas.Link] = []
    emails = _read_csv(zf, "Email Addresses.csv")
    if emails:
        addr = _get(emails[0], "Email Address")
        if addr:
            links.append(schemas.Link(label="Email", url=f"mailto:{addr}"))

    profile = schemas.ProfileUpdate(
        name=name,
        headline=_get(p, "Headline"),
        location=_get(p, "Geo Location", "Location"),
        about=_get(p, "Summary"),
        skills=skills,
        experiences=experiences,
        education=education,
        links=links,
    )

    gaps: list[str] = []
    if not experiences:
        gaps.append("No positions found in the export — add your work experience.")
    if not profile.about:
        gaps.append("Add a short summary about yourself.")

    return schemas.ParsedProfile(profile=profile, gap_questions=gaps, source="linkedin")
