"""Check-in and QR accreditation endpoints."""
from datetime import timezone
import logging
import math
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_, update
from sqlalchemy.orm import Session
from app.core import event
from app.core.database import get_db
from app.core.auth import require_organizer
from app.models.user import User
from app.models.team import TeamMember
from app.schemas.checkin import CheckinInput, CheckinResult, RegisteredParticipantsPage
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


@router.get("/registered", response_model=RegisteredParticipantsPage)
def list_registered_participants(
    page: int = Query(1, ge=1, description="Número de página (1-indexed)"),
    page_size: int = Query(10, ge=1, le=50, description="Elementos por página"),
    q: Optional[str] = Query(None, description="Filtro opcional por nombre o correo"),
    current_organizer: User = Depends(require_organizer),
    db: Session = Depends(get_db),
):
    """Return paginated checked-in participants ordered by most recent check-in first."""
    base_query = db.query(User).filter(User.checked_in.is_(True))
    if q and q.strip():
        term = f"%{q.strip()}%"
        base_query = base_query.filter(
            or_(
                User.full_name.ilike(term),
                User.email.ilike(term),
                User.university.ilike(term),
            )
        )

    total = base_query.count()
    total_pages = max(1, math.ceil(total / page_size)) if total > 0 else 1
    safe_page = min(page, total_pages)
    offset = (safe_page - 1) * page_size

    users = (
        base_query.order_by(User.checked_in_at.desc(), User.created_at.desc())
        .offset(offset)
        .limit(page_size)
        .all()
    )
    if not users:
        return RegisteredParticipantsPage(
            items=[],
            total=total,
            page=safe_page,
            page_size=page_size,
            total_pages=total_pages,
        )

    user_ids = [u.id for u in users]
    memberships = (
        db.query(TeamMember)
        .filter(TeamMember.user_id.in_(user_ids))
        .all()
    )
    team_by_user = {
        m.user_id: (m.team.name if m.team else "Sin equipo asignado")
        for m in memberships
    }

    now = event.utcnow()
    if now.tzinfo is None:
        now = now.replace(tzinfo=timezone.utc)
    else:
        now = now.astimezone(timezone.utc)

    items = [
        CheckinResult(
            success=True,
            already_checked_in=False,
            user=u,
            team_name=team_by_user.get(u.id, "Sin equipo asignado"),
            timestamp=u.checked_in_at or u.created_at or now,
        )
        for u in users
    ]
    return RegisteredParticipantsPage(
        items=items,
        total=total,
        page=safe_page,
        page_size=page_size,
        total_pages=total_pages,
    )
