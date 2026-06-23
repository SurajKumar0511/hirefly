"""Master profile read API (spec §5.5)."""
from fastapi import APIRouter, HTTPException

from ..data import get_profile
from ..schemas import MasterProfile

router = APIRouter(prefix="/api/profile", tags=["profile"])


@router.get("/{username}", response_model=MasterProfile)
def read_profile(username: str) -> MasterProfile:
    profile = get_profile(username)
    if profile is None:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile
