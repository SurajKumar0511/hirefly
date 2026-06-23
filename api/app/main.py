"""Hirefly API — FastAPI backend (spec §5.1).

All business logic, AI, and agents live here. The Next.js frontend talks to
this over REST/JSON. Auto-generated OpenAPI docs at /docs.
"""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import profiles
from .config import get_settings
from .db import SessionLocal, init_db
from .routers import auth, health, linkedin, profile, resume

settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    with SessionLocal() as db:
        profiles.seed_demo(db)
    yield


app = FastAPI(
    title="Hirefly API",
    version="0.2.0",
    description="AI career platform backend.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(auth.router)
app.include_router(profile.router)
app.include_router(resume.router)
app.include_router(linkedin.router)


@app.get("/")
def root() -> dict:
    return {"name": "Hirefly API", "docs": "/docs"}
