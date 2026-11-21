"""Challenge management endpoints."""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core import event
from app.core.database import get_db
from app.core.auth import get_optional_current_user
from app.models.user import User
from app.schemas.challenge import ChallengeDetail

router = APIRouter(prefix="/challenge", tags=["Challenge"])


@router.get("", response_model=ChallengeDetail)
def get_current_challenge(
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
):
    """Get the active hackathon challenge.

    If locked and user is not an organizer/admin (or is anonymous), description is masked with a countdown.
    """
    challenge = event.get_event_challenge(db)
    if not challenge:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No hay ningún reto activo configurado para este evento.",
        )

    is_admin = bool(current_user and current_user.role in ("organizer", "admin"))
    if (not challenge.is_unlocked or not challenge.is_active) and not is_admin:
        return ChallengeDetail(
            id=challenge.id,
            title=event.PUBLIC_TITLE,
            slug=challenge.slug,
            description=event.PUBLIC_TEASER,
            rules=None,
            release_at=challenge.release_at,
            deadline_at=challenge.deadline_at,
            is_unlocked=False,
        )

    return challenge
