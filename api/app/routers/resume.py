"""Resume tailoring — Pillar 2 headline feature (spec §2)."""
from fastapi import APIRouter, HTTPException

from ..data import get_profile
from ..llm import get_gateway
from ..schemas import TailorRequest, TailorResult

router = APIRouter(prefix="/api/resume", tags=["resume"])


@router.post("/tailor", response_model=TailorResult)
def tailor(req: TailorRequest) -> TailorResult:
    profile = get_profile(req.username)
    if profile is None:
        raise HTTPException(status_code=404, detail="Profile not found")
    return get_gateway().tailor_resume(req.job_description, profile)
