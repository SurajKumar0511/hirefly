"""Master profile API (spec §5.5) — the single source of truth.

`/me` is the authenticated owner's profile (manual entry/edit lives here).
`/{username}` is the public read used by the portfolio page.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import profiles, schemas
from ..db import get_db
from ..deps import get_current_user
from ..models import MasterProfile, User

router = APIRouter(prefix="/api/profile", tags=["profile"])


@router.get("/me", response_model=schemas.MasterProfile)
def get_my_profile(user: User = Depends(get_current_user)) -> schemas.MasterProfile:
    return profiles.to_schema(user.profile)


@router.put("/me", response_model=schemas.MasterProfile)
def update_my_profile(
    update: schemas.ProfileUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> schemas.MasterProfile:
    profiles.apply_update(user.profile, update)
    db.commit()
    db.refresh(user.profile)
    return profiles.to_schema(user.profile)


@router.get("/{username}", response_model=schemas.MasterProfile)
def get_public_profile(
    username: str, db: Session = Depends(get_db)
) -> schemas.MasterProfile:
    row = db.query(MasterProfile).filter(MasterProfile.username == username).first()
    if row is None:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profiles.to_schema(row)
