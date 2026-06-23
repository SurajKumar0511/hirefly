"""Pydantic schemas — the structured-output / API contract (spec §6.2).

Every AI response that feeds the app is forced into one of these models,
which makes outputs predictable and testable.
"""
from pydantic import BaseModel, EmailStr, Field


# ---------- Profile building blocks ----------
class Experience(BaseModel):
    role: str = ""
    company: str = ""
    start: str = ""
    end: str = ""
    highlights: list[str] = Field(default_factory=list)


class Education(BaseModel):
    school: str = ""
    degree: str = ""
    field: str = ""
    start: str = ""
    end: str = ""


class Project(BaseModel):
    name: str = ""
    description: str = ""
    tags: list[str] = Field(default_factory=list)
    link: str | None = None


class Link(BaseModel):
    label: str
    url: str


class MasterProfile(BaseModel):
    """Single source of truth — everything else reads from this (spec §1.2)."""

    username: str
    name: str = ""
    headline: str = ""
    location: str = ""
    about: str = ""
    accent: str = "#6d7bff"
    skills: list[str] = Field(default_factory=list)
    experiences: list[Experience] = Field(default_factory=list)
    education: list[Education] = Field(default_factory=list)
    projects: list[Project] = Field(default_factory=list)
    links: list[Link] = Field(default_factory=list)


class ProfileUpdate(BaseModel):
    """Manual entry / edit — username is fixed per user, so it's not editable here."""

    name: str = ""
    headline: str = ""
    location: str = ""
    about: str = ""
    accent: str = "#6d7bff"
    skills: list[str] = Field(default_factory=list)
    experiences: list[Experience] = Field(default_factory=list)
    education: list[Education] = Field(default_factory=list)
    projects: list[Project] = Field(default_factory=list)
    links: list[Link] = Field(default_factory=list)


# ---------- Auth ----------
class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)
    username: str = Field(min_length=3, max_length=30, pattern=r"^[a-z0-9_-]+$")


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(BaseModel):
    id: str
    email: EmailStr
    username: str


# ---------- Ingestion (resume / LinkedIn) ----------
class ParsedProfile(BaseModel):
    """Output of resume/LinkedIn import: a profile draft + gaps to confirm."""

    profile: ProfileUpdate
    gap_questions: list[str] = Field(default_factory=list)
    source: str = "manual"  # "resume" | "linkedin" | "manual"


# ---------- Resume tailoring (Pillar 2) ----------
class TailorRequest(BaseModel):
    job_description: str = Field(min_length=1)


class TailorResult(BaseModel):
    matchScore: int = Field(ge=0, le=100)
    matchedKeywords: list[str]
    missingKeywords: list[str]
    summary: str
    bullets: list[str]
