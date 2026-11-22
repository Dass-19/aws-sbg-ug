"""Submissions endpoints."""
from datetime import datetime, timezone
import logging
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.core import event
from app.core.database import get_db
from app.core.auth import get_current_user, require_judge
from app.models.user import User
from app.models.team import TeamMember
from app.models.submission import Submission
from app.models.evaluation import Score
from app.schemas.submission import SubmissionInput, SubmissionDetail

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/submissions", tags=["Submissions"])


def _apply_submission_fields(submission: Submission, sub_data: SubmissionInput, arch_url: str) -> None:
    submission.project_name = sub_data.project_name.strip()
    submission.summary = sub_data.summary.strip()
    submission.repo_url = str(sub_data.repo_url).strip()
    submission.demo_url = str(sub_data.demo_url).strip() if sub_data.demo_url else None
    submission.cloud_services = sub_data.cloud_services.strip()
    submission.architecture_url = arch_url


def _update_existing_submission(
    db: Session,
    submission: Submission,
    sub_data: SubmissionInput,
    now: datetime,
    arch_url: str,
) -> Submission:
    if submission.status == "submitted":
        if sub_data.status == "draft":
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Una entrega enviada no puede volver a borrador.",
            )
        has_scores = (
            db.query(Score.id).filter(Score.submission_id == submission.id).first()
            is not None
        )
        if has_scores:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="La entrega ya fue calificada y no puede modificarse.",
            )
        _apply_submission_fields(submission, sub_data, arch_url)
    else:
        _apply_submission_fields(submission, sub_data, arch_url)
        submission.status = sub_data.status
        if sub_data.status == "submitted":
            submission.submitted_at = submission.submitted_at or now
            submission.auto_submitted = False

    submission.updated_at = now
    db.commit()
    db.refresh(submission)
    return submission


@router.get("/my", response_model=SubmissionDetail)
def get_my_submission(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get the current team's submission (draft or submitted)."""
    event.finalize_expired_drafts(db)
    membership = db.query(TeamMember).filter(TeamMember.user_id == current_user.id).first()
    if not membership:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Debes unirte o crear un equipo antes de gestionar una entrega.",
        )

    submission = db.query(Submission).filter(Submission.team_id == membership.team_id).first()
    if not submission:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tu equipo no ha creado ningún borrador de entrega todavía.",
        )
    has_scores = (
        db.query(Score.id).filter(Score.submission_id == submission.id).first() is not None
    )
    submission.is_locked = has_scores
    return submission


@router.put("/my", response_model=SubmissionDetail)
def upsert_my_submission(
    sub_data: SubmissionInput,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Save or update team submission as draft or submitted."""
    membership = db.query(TeamMember).filter(TeamMember.user_id == current_user.id).first()
    if not membership:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Debes unirte o crear un equipo antes de gestionar una entrega.",
        )

    # Check challenge deadline (fail-closed if event challenge is missing)
    challenge = event.get_event_challenge(db)
    if not challenge:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="El evento no está configurado.",
        )

    now = event.utcnow()
    if now.tzinfo is None:
        now = now.replace(tzinfo=timezone.utc)
    else:
        now = now.astimezone(timezone.utc)

    event.finalize_expired_drafts(db, now=now)

    release = challenge.release_at
    if release.tzinfo is None:
        release = release.replace(tzinfo=timezone.utc)
    else:
        release = release.astimezone(timezone.utc)

    if now < release and current_user.role not in ("organizer", "admin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Las entregas de proyectos se habilitan al revelarse el reto (23 de enero de 2027, 09:00 GMT-5).",
        )

    deadline = challenge.deadline_at
    if deadline.tzinfo is None:
        deadline = deadline.replace(tzinfo=timezone.utc)
    else:
        deadline = deadline.astimezone(timezone.utc)

    if now > deadline and current_user.role not in ("organizer", "admin"):
        logger.info(
            "Entrega bloqueada tras cierre: team_id=%s now=%s deadline=%s",
            membership.team_id,
            now.isoformat(),
            deadline.isoformat(),
        )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="El tiempo límite para enviar o modificar entregas ha finalizado.",
        )

    submission = (
        db.query(Submission)
        .filter(Submission.team_id == membership.team_id)
        .with_for_update()
        .first()
    )
    arch_url = str(sub_data.architecture_url or sub_data.repo_url or "").strip()
    if submission:
        return _update_existing_submission(db, submission, sub_data, now, arch_url)

    submission = Submission(
        team_id=membership.team_id,
        project_name=sub_data.project_name.strip(),
        summary=sub_data.summary.strip(),
        repo_url=str(sub_data.repo_url).strip(),
        demo_url=str(sub_data.demo_url).strip() if sub_data.demo_url else None,
        cloud_services=sub_data.cloud_services.strip(),
        architecture_url=arch_url,
        status=sub_data.status,
        auto_submitted=False,
        submitted_at=now if sub_data.status == "submitted" else None,
        created_at=now,
        updated_at=now,
    )
    db.add(submission)
    try:
        db.commit()
        db.refresh(submission)
        return submission
    except IntegrityError:
        db.rollback()
        existing = (
            db.query(Submission)
            .filter(Submission.team_id == membership.team_id)
            .with_for_update()
            .first()
        )
        if not existing:
            raise
        return _update_existing_submission(db, existing, sub_data, now, arch_url)


@router.get("/all", response_model=List[SubmissionDetail])
def list_all_submissions(
    current_user: User = Depends(require_judge),
    db: Session = Depends(get_db),
):
    """List all submissions (accessible to judges and organizers)."""
    event.finalize_expired_drafts(db)
    return db.query(Submission).filter(Submission.status == "submitted").all()
