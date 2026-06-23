"""Mapping helpers between the MasterProfile ORM row and Pydantic schemas,
plus a demo-profile seed so the public portfolio (/u/ada) works on a fresh DB."""
from sqlalchemy.orm import Session

from . import schemas
from .models import MasterProfile, User
from .security import hash_password


def to_schema(row: MasterProfile) -> schemas.MasterProfile:
    return schemas.MasterProfile(
        username=row.username,
        name=row.name,
        headline=row.headline,
        location=row.location,
        about=row.about,
        accent=row.accent,
        skills=row.skills or [],
        experiences=row.experiences or [],
        education=row.education or [],
        projects=row.projects or [],
        links=row.links or [],
    )


def apply_update(row: MasterProfile, update: schemas.ProfileUpdate) -> None:
    row.name = update.name
    row.headline = update.headline
    row.location = update.location
    row.about = update.about
    row.accent = update.accent
    row.skills = update.skills
    row.experiences = [e.model_dump() for e in update.experiences]
    row.education = [e.model_dump() for e in update.education]
    row.projects = [p.model_dump() for p in update.projects]
    row.links = [l.model_dump() for l in update.links]


def seed_demo(db: Session) -> None:
    """Create the demo 'ada' account+profile if the users table is empty."""
    if db.query(User).first() is not None:
        return
    user = User(email="ada@example.com", password_hash=hash_password("demopassword"))
    db.add(user)
    db.flush()
    profile = MasterProfile(
        user_id=user.id,
        username="ada",
        name="Ada Okafor",
        headline="Senior Product Engineer · React, Python, ML",
        location="Lisbon, Portugal",
        accent="#6d7bff",
        about=(
            "Product-minded engineer who ships fast and sweats the details. Seven years "
            "turning fuzzy ideas into measurable revenue."
        ),
        skills=[
            "TypeScript", "React / Next.js", "Python / FastAPI", "PostgreSQL",
            "LLM apps", "Three.js", "AWS", "Design systems",
        ],
        experiences=[
            {
                "role": "Senior Product Engineer", "company": "Northwind",
                "start": "2022", "end": "Present",
                "highlights": [
                    "Led a 4-person squad rebuilding checkout, lifting conversion 18%.",
                    "Shipped an LLM support assistant that deflected 40% of tickets.",
                ],
            },
            {
                "role": "Full-stack Engineer", "company": "Brightloom",
                "start": "2019", "end": "2022",
                "highlights": [
                    "Built the real-time analytics dashboard used by 12k businesses.",
                    "Cut p95 API latency from 800ms to 120ms.",
                ],
            },
        ],
        education=[
            {"school": "University of Lagos", "degree": "BSc", "field": "Computer Science",
             "start": "2012", "end": "2016"}
        ],
        projects=[
            {"name": "Hirefly", "description": "AI career platform.",
             "tags": ["Next.js", "FastAPI", "LLMs"], "link": None},
        ],
        links=[
            {"label": "GitHub", "url": "https://github.com"},
            {"label": "LinkedIn", "url": "https://linkedin.com"},
        ],
    )
    db.add(profile)
    db.commit()
