"""Demo profiles mirroring the frontend sample data. Replace with the
Postgres-backed MasterProfile store once persistence lands (spec §5.5)."""
from .schemas import Experience, Link, MasterProfile, Project

_PROFILES: dict[str, MasterProfile] = {
    "ada": MasterProfile(
        username="ada",
        name="Ada Okafor",
        headline="Senior Product Engineer · React, Python, ML",
        location="Lisbon, Portugal",
        accent="#6d7bff",
        about=(
            "Product-minded engineer who ships fast and sweats the details. Seven years "
            "turning fuzzy ideas into measurable revenue, from 0→1 launches to scaling "
            "platforms past a million users."
        ),
        skills=[
            "TypeScript", "React / Next.js", "Python / FastAPI", "PostgreSQL",
            "LLM apps", "Three.js", "AWS", "Design systems",
        ],
        experiences=[
            Experience(
                role="Senior Product Engineer",
                company="Northwind",
                start="2022",
                end="Present",
                highlights=[
                    "Led a 4-person squad rebuilding the checkout flow, lifting conversion 18%.",
                    "Shipped an LLM support assistant that deflected 40% of tickets.",
                ],
            ),
            Experience(
                role="Full-stack Engineer",
                company="Brightloom",
                start="2019",
                end="2022",
                highlights=[
                    "Built the real-time analytics dashboard used by 12k businesses.",
                    "Cut p95 API latency from 800ms to 120ms.",
                ],
            ),
        ],
        projects=[
            Project(
                name="Hirefly",
                description="AI career platform — tailored resumes, portfolios, and agents.",
                tags=["Next.js", "FastAPI", "LLMs"],
            ),
            Project(
                name="Lumen",
                description="Open-source WebGL data-viz toolkit, 4k+ stars.",
                tags=["Three.js", "TypeScript"],
            ),
        ],
        links=[
            Link(label="GitHub", url="https://github.com"),
            Link(label="LinkedIn", url="https://linkedin.com"),
            Link(label="Email", url="mailto:hello@example.com"),
        ],
    )
}


def get_profile(username: str) -> MasterProfile | None:
    return _PROFILES.get(username)
