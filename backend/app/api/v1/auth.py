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
    """Update participant profile details (name, academic/work background, phone, social, github)."""
    if profile_update.full_name is not None:
        cleaned_name = profile_update.full_name.strip()[:255]
        if not cleaned_name:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El nombre completo no puede estar vacío.",
            )
        current_user.full_name = cleaned_name
    if profile_update.participant_type is not None:
        current_user.participant_type = profile_update.participant_type
    if profile_update.university is not None:
        current_user.university = profile_update.university.strip()[:255] or None
    if profile_update.career is not None:
        current_user.career = profile_update.career.strip()[:160] or None
    if profile_update.job_role is not None:
        current_user.job_role = profile_update.job_role.strip()[:160] or None
    if profile_update.company is not None:
        current_user.company = profile_update.company.strip()[:160] or None
    if profile_update.phone is not None:
        cleaned_phone = profile_update.phone.strip()[:32]
        if cleaned_phone:
            digits = "".join(ch for ch in cleaned_phone if ch.isdigit())
            if len(digits) < 7:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Ingresa un número de teléfono válido (al menos 7 dígitos).",
                )
        current_user.phone = cleaned_phone or None
    if profile_update.social_url is not None:
        cleaned_social = profile_update.social_url.strip()[:255]
        current_user.social_url = cleaned_social or None
    if profile_update.github_login is not None:
        cleaned = profile_update.github_login.strip().lstrip("@")[:64]
        current_user.github_login = cleaned or None
    db.commit()
    db.refresh(current_user)
    return current_user
