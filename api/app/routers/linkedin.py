"""LinkedIn import (spec Pillar 1) — user uploads their own data-export ZIP."""
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from .. import linkedin
from ..deps import get_current_user
from ..models import User
from ..schemas import ParsedProfile

router = APIRouter(prefix="/api/linkedin", tags=["linkedin"])

_MAX_BYTES = 25 * 1024 * 1024  # LinkedIn archives can be a few MB


@router.post("/import", response_model=ParsedProfile)
async def import_export(
    file: UploadFile = File(...),
    _user: User = Depends(get_current_user),
) -> ParsedProfile:
    data = await file.read()
    if len(data) > _MAX_BYTES:
        raise HTTPException(status_code=413, detail="File too large (max 25 MB)")
    try:
        return linkedin.parse_linkedin_export(data)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
