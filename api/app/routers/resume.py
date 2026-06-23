"""Resume features — parsing (Phase A) + tailoring (Pillar 2)."""
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from .. import parsing, profiles
from ..deps import get_current_user
from ..llm import get_gateway
from ..models import User
from ..schemas import ParsedProfile, TailorRequest, TailorResult

router = APIRouter(prefix="/api/resume", tags=["resume"])

_MAX_BYTES = 5 * 1024 * 1024  # 5 MB upload cap


@router.post("/parse", response_model=ParsedProfile)
async def parse(
    file: UploadFile = File(...),
    _user: User = Depends(get_current_user),
) -> ParsedProfile:
    data = await file.read()
    if len(data) > _MAX_BYTES:
        raise HTTPException(status_code=413, detail="File too large (max 5 MB)")
    try:
        return parsing.parse_resume(file.filename or "resume", data)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/tailor", response_model=TailorResult)
def tailor(req: TailorRequest, user: User = Depends(get_current_user)) -> TailorResult:
    profile = profiles.to_schema(user.profile)
    return get_gateway().tailor_resume(req.job_description, profile)
