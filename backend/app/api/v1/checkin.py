"""Check-in and QR accreditation endpoints."""
from datetime import timezone
import logging
from typing import List
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_, update
from sqlalchemy.orm import Session
from app.core import event
from app.core.database import get_db
from app.core.auth import require_organizer
from app.models.user import User
from app.models.team import TeamMember
from app.schemas.checkin import CheckinInput, CheckinResult
from app.schemas.user import UserProfile

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/checkin", tags=["Check-in & QR Accreditation"])


@router.post("/scan", response_model=CheckinResult)
def scan_qr_ticket(
    checkin_data: CheckinInput,
    current_organizer: User = Depends(require_organizer),
    db: Session = Depends(get_db),
):
    """Scan and process a participant's QR code atomically. Restricted to organizers."""
    hash_code = checkin_data.qr_hash.strip().lower()
    now = event.utcnow()
    if now.tzinfo is None:
        now = now.replace(tzinfo=timezone.utc)
    else:
        now = now.astimezone(timezone.utc)

    stmt = (
        update(User)
        .where(User.qr_code_hash == hash_code, User.checked_in.is_(False))
        .values(checked_in=True, checked_in_at=now)
        .returning(User.id)
    )
    updated_id = db.execute(stmt).scalar_one_or_none()

    if updated_id is not None:
        db.commit()
        already = False
        user = db.query(User).filter(User.id == updated_id).first()
    else:
        db.rollback()
        user = db.query(User).filter(User.qr_code_hash == hash_code).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Código QR no reconocido o participante no registrado.",
            )
        already = True

    logger.info(
        "Check-in procesado: organizer_id=%s user_id=%s already=%s",
        current_organizer.id,
        user.id,
        already,
    )

    membership = db.query(TeamMember).filter(TeamMember.user_id == user.id).first()
    team_name = membership.team.name if membership else "Sin equipo asignado"

    return CheckinResult(
        success=True,
        already_checked_in=already,
        user=user,
        team_name=team_name,
        timestamp=user.checked_in_at or now,
    )


@router.get("/search", response_model=List[UserProfile])
def manual_search_participants(
    q: str = Query(..., min_length=2, description="Search by name, email or university"),
    current_organizer: User = Depends(require_organizer),
    db: Session = Depends(get_db),
):
    """Manual search fallback for check-in desk if participant has no battery or camera issues."""
    term = f"%{q.strip()}%"
    return db.query(User).filter(
        or_(
            User.full_name.ilike(term),
            User.email.ilike(term),
            User.university.ilike(term),
        )
    ).limit(20).all()
