"""Hirefly API — FastAPI backend (spec §5.1).

All business logic, AI, and agents live here. The Next.js frontend talks to
this over REST/JSON. Auto-generated OpenAPI docs at /docs.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import get_settings
from .routers import health, profile, resume

settings = get_settings()

app = FastAPI(
    title="Hirefly API",
    version="0.1.0",
    description="AI career platform backend.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(profile.router)
app.include_router(resume.router)


@app.get("/")
def root() -> dict:
    return {"name": "Hirefly API", "docs": "/docs"}
