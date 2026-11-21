"""Validation and persistence service for the single event challenge content."""
from datetime import datetime, timezone
import hashlib
import json
from typing import Any, Optional, Union

from pydantic import BaseModel, ConfigDict, Field, field_validator
from sqlalchemy.orm import Session

from app.core import event


class ChallengeContent(BaseModel):
    model_config = ConfigDict(extra="forbid", hide_input_in_errors=True)

    title: str = Field(min_length=1, max_length=255)
    description: str = Field(min_length=1)
    rules: Optional[str] = None

    @field_validator("title", "description")
    @classmethod
    def _non_blank(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("el campo no puede estar vacío")
        return stripped

    @field_validator("rules")
    @classmethod
    def _normalize_rules(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        stripped = value.strip()
        return stripped or None


def _compute_digest_and_lengths(content: ChallengeContent) -> tuple[str, dict[str, int]]:
    canonical = json.dumps(
        {
            "title": content.title,
            "description": content.description,
            "rules": content.rules,
        },
        sort_keys=True,
        ensure_ascii=False,
    ).encode("utf-8")
    digest = hashlib.sha256(canonical).hexdigest()[:12]
    lengths = {
        "title": len(content.title),
        "description": len(content.description),
        "rules": len(content.rules or ""),
    }
    return digest, lengths


def load_challenge_content(
    db: Session,
    payload: Union[dict[str, Any], str, bytes],
    *,
    dry_run: bool = False,
) -> dict[str, Any]:
    """Validate and upsert title, description, and rules for EVENT_SLUG without logging content."""
    if isinstance(payload, (str, bytes)):
        parsed = json.loads(payload)
    else:
        parsed = payload

    if not isinstance(parsed, dict):
        raise ValueError("El contenido del reto debe ser un objeto JSON")

    content = ChallengeContent.model_validate(parsed)
    digest, lengths = _compute_digest_and_lengths(content)

    challenge = event.get_event_challenge(db)
    if challenge is None:
        raise LookupError(
            f"No existe el reto '{event.EVENT_SLUG}' en la base de datos. Ejecuta las migraciones."
        )

    if not dry_run:
        challenge.title = content.title
        challenge.description = content.description
        challenge.rules = content.rules
        db.commit()

    return {
        "status": "ok",
        "dry_run": dry_run,
        "sha256": digest,
        "lengths": lengths,
    }


def _to_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def set_event_dates(
    db: Session,
    release_at: datetime,
    deadline_at: datetime,
) -> dict[str, str]:
    """Update release_at and deadline_at in UTC for EVENT_SLUG (development testing helper)."""
    rel_utc = _to_utc(release_at)
    dl_utc = _to_utc(deadline_at)
    if dl_utc <= rel_utc:
        raise ValueError("deadline_at debe ser posterior a release_at")

    challenge = event.get_event_challenge(db)
    if challenge is None:
        raise LookupError(
            f"No existe el reto '{event.EVENT_SLUG}' en la base de datos. Ejecuta las migraciones."
        )

    challenge.release_at = rel_utc
    challenge.deadline_at = dl_utc
    db.commit()

    return {
        "status": "ok",
        "release_at": rel_utc.isoformat(),
        "deadline_at": dl_utc.isoformat(),
    }
