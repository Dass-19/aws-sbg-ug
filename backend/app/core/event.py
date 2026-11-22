"""Event calendar constants, public challenge text, single clock, and lazy auto-submit."""
from datetime import datetime, timedelta, timezone
from decimal import Decimal
import logging
from typing import TYPE_CHECKING, Optional

from sqlalchemy import update
from sqlalchemy.orm import Session

if TYPE_CHECKING:
    from app.models.challenge import Challenge

logger = logging.getLogger(__name__)

EVENT_TZ = timezone(timedelta(hours=-5), name="ECT")
EVENT_SLUG = "hackathon-aws-ug-2027"
REGISTRATION_OPENS_AT = datetime(2026, 12, 18, 10, 0, tzinfo=EVENT_TZ)
REGISTRATION_CLOSES_AT = datetime(2027, 1, 17, 10, 0, tzinfo=EVENT_TZ)
REGISTRATION_BYPASS_ROLES = frozenset({"admin", "organizer"})
EVENT_RELEASE_AT = datetime(2027, 1, 23, 9, 0, tzinfo=EVENT_TZ)
EVENT_DEADLINE_AT = datetime(2027, 1, 23, 18, 0, tzinfo=EVENT_TZ)

PUBLIC_TITLE = "Hackathon de Data Science & IA en AWS"
PUBLIC_TEASER = (
    "No basta con entrenar un buen modelo en tu laptop… el verdadero reto es "
    "desplegarlo en la nube.🔥 Muy pronto: Hackathon de Data Science & IA en AWS"
)

DEFAULT_CRITERIA = [
    {
        "name": "Innovación y Originalidad",
        "description": "Propuesta de valor única y creatividad técnica",
        "weight": Decimal("0.25"),
        "max_score": 10,
        "display_order": 1,
    },
    {
        "name": "Arquitectura Cloud AWS",
        "description": "Uso efectivo de servicios Serverless, IA o Cloud AWS",
        "weight": Decimal("0.35"),
        "max_score": 10,
        "display_order": 2,
    },
    {
        "name": "Viabilidad e Impacto",
        "description": "Aplicabilidad en el mundo real y resolución del reto",
        "weight": Decimal("0.20"),
        "max_score": 10,
        "display_order": 3,
    },
    {
        "name": "Pitch y Demostración",
        "description": "Claridad de la presentación y funcionamiento de la demo",
        "weight": Decimal("0.20"),
        "max_score": 10,
        "display_order": 4,
    },
]


def utcnow() -> datetime:
    """Single source of current UTC time across the backend."""
    return datetime.now(timezone.utc)


def get_registration_status(now: Optional[datetime] = None) -> dict:
    """Return current team registration window status in UTC."""
    current = now or utcnow()
    if current.tzinfo is None:
        current = current.replace(tzinfo=timezone.utc)
    else:
        current = current.astimezone(timezone.utc)

    opens_utc = REGISTRATION_OPENS_AT.astimezone(timezone.utc)
    closes_utc = REGISTRATION_CLOSES_AT.astimezone(timezone.utc)

    if current < opens_utc:
        window_status = "upcoming"
    elif current >= closes_utc:
        window_status = "closed"
    else:
        window_status = "open"

    return {
        "status": window_status,
        "is_open": window_status == "open",
        "opens_at": opens_utc,
        "closes_at": closes_utc,
        "server_time": current,
    }


def get_event_challenge(db: Session) -> Optional["Challenge"]:
    """Fetch the single event challenge row by its canonical slug."""
    from app.models.challenge import Challenge

    return db.query(Challenge).filter(Challenge.slug == EVENT_SLUG).first()


def finalize_expired_drafts(db: Session, now: Optional[datetime] = None) -> int:
    """Promote all draft submissions to submitted once deadline_at has passed."""
    from app.models.submission import Submission

    challenge = get_event_challenge(db)
    if challenge is None:
        return 0

    current = now or utcnow()
    if current.tzinfo is None:
        current = current.replace(tzinfo=timezone.utc)
    else:
        current = current.astimezone(timezone.utc)

    deadline = challenge.deadline_at
    if deadline.tzinfo is None:
        deadline = deadline.replace(tzinfo=timezone.utc)
    else:
        deadline = deadline.astimezone(timezone.utc)

    if current <= deadline:
        return 0

    stmt = (
        update(Submission)
        .where(Submission.status == "draft")
        .values(
            status="submitted",
            submitted_at=deadline,
            auto_submitted=True,
            updated_at=current,
        )
    )
    result = db.execute(stmt)
    db.commit()
    rows_updated = result.rowcount or 0
    if rows_updated > 0:
        logger.info("Auto-submit ejecutado tras cierre: rows_updated=%d", rows_updated)
    return rows_updated
