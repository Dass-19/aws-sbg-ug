"""Authentication and User Profile endpoints."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.user import UserProfile, UserUpdate

router = APIRouter(prefix="/auth", tags=["Authentication & Profile"])


@router.post("/sync", response_model=UserProfile)
def sync_user_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Sync authenticated Firebase user with database and return profile."""
    return current_user


@router.get("/me", response_model=UserProfile)
def get_my_profile(
    current_user: User = Depends(get_current_user),
):
    """Get the current authenticated user's profile."""
    return current_user


@router.patch("/me", response_model=UserProfile)
def update_my_profile(
    profile_update: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update profile details (name, university, github_login)."""
    if profile_update.full_name is not None:
        current_user.full_name = profile_update.full_name
    if profile_update.university is not None:
        current_user.university = profile_update.university
    if profile_update.github_login is not None:
        cleaned = profile_update.github_login.strip().lstrip("@")[:64]
        current_user.github_login = cleaned or None
    db.commit()
    db.refresh(current_user)
    return current_user
