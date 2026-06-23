"""Pydantic schemas — the structured-output contract (spec §6.2).

Every AI response that feeds the app is forced into one of these models,
which makes outputs predictable and testable.
"""
from pydantic import BaseModel, Field


class Experience(BaseModel):
    role: str
    company: str
    start: str
    end: str
    highlights: list[str] = Field(default_factory=list)


class Project(BaseModel):
    name: str
    description: str
    tags: list[str] = Field(default_factory=list)
    link: str | None = None


class Link(BaseModel):
    label: str
    url: str


class MasterProfile(BaseModel):
    """Single source of truth — everything else reads from this (spec §1.2)."""

    username: str
    name: str
    headline: str
    location: str
    about: str
    accent: str = "#6d7bff"
    skills: list[str] = Field(default_factory=list)
    experiences: list[Experience] = Field(default_factory=list)
    projects: list[Project] = Field(default_factory=list)
    links: list[Link] = Field(default_factory=list)


class TailorRequest(BaseModel):
    job_description: str = Field(min_length=1)
    username: str = "ada"


class TailorResult(BaseModel):
    """Headline feature output (spec Pillar 2)."""

    matchScore: int = Field(ge=0, le=100)
    matchedKeywords: list[str]
    missingKeywords: list[str]
    summary: str
    bullets: list[str]
