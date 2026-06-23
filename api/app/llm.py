"""LLM gateway (spec §6.2).

A single internal module that wraps all LLM calls. Feature code never calls
the model directly — it goes through here, so model choice, retries, timeouts,
and (later) token/cost logging live in one place. Forces structured Pydantic
output. Degrades to a heuristic when no API key is configured, so the app
runs end-to-end out of the box.
"""
from __future__ import annotations

import json
import re

from .config import get_settings
from .schemas import MasterProfile, TailorResult

# Skills we recognize for the heuristic fallback / keyword analysis.
_SKILL_VOCAB = [
    "typescript", "javascript", "react", "next.js", "node", "python", "fastapi",
    "django", "postgresql", "redis", "aws", "gcp", "docker", "kubernetes",
    "llm", "machine learning", "three.js", "graphql", "rest", "ci/cd",
]

_TAILOR_SYSTEM = """You are an expert resume writer and ATS specialist.
Given a candidate's master profile and a target job description, produce a JSON
object that tailors the candidate to the job. Respond with ONLY valid JSON, no
prose, matching exactly this shape:
{
  "matchScore": <int 0-100, honest fit estimate>,
  "matchedKeywords": [<skills/requirements from the JD the candidate clearly has>],
  "missingKeywords": [<important JD requirements the candidate lacks or under-shows>],
  "summary": "<2-sentence plain-language assessment of fit>",
  "bullets": [<3-5 resume bullets, rewritten from the candidate's real experience,
              quantified where possible, using language that mirrors the JD>]
}
Never invent experience the candidate does not have."""


def _heuristic_tailor(job_description: str, profile: MasterProfile) -> TailorResult:
    jd = job_description.lower()
    have = {s.lower() for s in profile.skills}
    matched = [s for s in _SKILL_VOCAB if s in jd and any(s in h for h in have)]
    missing = [s for s in _SKILL_VOCAB if s in jd and not any(s in h for h in have)][:5]
    score = max(35, min(96, 45 + len(matched) * 8 - len(missing) * 3))
    bullets = [
        h for exp in profile.experiences for h in exp.highlights
    ][:4] or ["Add experience to your master profile to generate tailored bullets."]
    return TailorResult(
        matchScore=score,
        matchedKeywords=matched,
        missingKeywords=missing,
        summary=(
            "Heuristic estimate (no LLM key configured). Set ANTHROPIC_API_KEY to get "
            "real Claude-tailored output."
        ),
        bullets=bullets,
    )


class LLMGateway:
    def __init__(self) -> None:
        self._settings = get_settings()
        self._client = None
        if self._settings.anthropic_api_key:
            try:
                import anthropic

                self._client = anthropic.Anthropic(
                    api_key=self._settings.anthropic_api_key
                )
            except ImportError:
                self._client = None

    @property
    def enabled(self) -> bool:
        return self._client is not None

    def complete_json(
        self,
        system: str,
        user: str,
        *,
        cheap: bool = False,
        max_tokens: int = 1024,
    ) -> dict | None:
        """Generic JSON completion through the gateway. Returns None if the LLM
        is disabled or the call fails — callers fall back to deterministic logic.
        `cheap=True` routes to the low-cost model to conserve tokens."""
        if not self._client:
            return None
        model = self._settings.llm_model_cheap if cheap else self._settings.llm_model
        try:
            msg = self._client.messages.create(
                model=model,
                max_tokens=max_tokens,
                system=system,
                messages=[{"role": "user", "content": user}],
            )
            text = "".join(b.text for b in msg.content if b.type == "text")
            return _extract_json(text)
        except Exception:
            return None

    def tailor_resume(
        self, job_description: str, profile: MasterProfile
    ) -> TailorResult:
        if not self._client:
            return _heuristic_tailor(job_description, profile)

        try:
            msg = self._client.messages.create(
                model=self._settings.llm_model,
                max_tokens=1024,
                system=_TAILOR_SYSTEM,
                messages=[
                    {
                        "role": "user",
                        "content": (
                            f"MASTER PROFILE:\n{profile.model_dump_json(indent=2)}\n\n"
                            f"JOB DESCRIPTION:\n{job_description}"
                        ),
                    }
                ],
            )
            text = "".join(
                block.text for block in msg.content if block.type == "text"
            )
            data = _extract_json(text)
            return TailorResult.model_validate(data)
        except Exception:
            # Never fail the request because the model misbehaved.
            return _heuristic_tailor(job_description, profile)


def _extract_json(text: str) -> dict:
    match = re.search(r"\{.*\}", text, re.DOTALL)
    return json.loads(match.group(0) if match else text)


_gateway: LLMGateway | None = None


def get_gateway() -> LLMGateway:
    global _gateway
    if _gateway is None:
        _gateway = LLMGateway()
    return _gateway
