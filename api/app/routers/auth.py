"""Auth — register / login / me (spec §5.4, self-contained JWT)."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import get_current_user
from ..models import MasterProfile, User
from ..schemas import LoginRequest, RegisterRequest, Token, UserOut
from ..security import create_access_token, hash_password, verify_password

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register(req: RegisterRequest, db: Session = Depends(get_db)) -> Token:
    if db.query(User).filter(User.email == req.email).first():
        raise HTTPException(status_code=409, detail="Email already registered")
    if db.query(MasterProfile).filter(MasterProfile.username == req.username).first():
        raise HTTPException(status_code=409, detail="Username already taken")

    user = User(email=req.email, password_hash=hash_password(req.password))
    db.add(user)
    db.flush()
    # Every user gets an (empty) master profile — the single source of truth.
    db.add(MasterProfile(user_id=user.id, username=req.username, name=""))
    db.commit()
    return Token(access_token=create_access_token(user.id))


@router.post("/login", response_model=Token)
def login(req: LoginRequest, db: Session = Depends(get_db)) -> Token:
    user = db.query(User).filter(User.email == req.email).first()
    if user is None or not verify_password(req.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return Token(access_token=create_access_token(user.id))


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)) -> UserOut:
    return UserOut(id=user.id, email=user.email, username=user.profile.username)
