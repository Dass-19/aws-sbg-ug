"""Submissions endpoints."""
from datetime import datetime, timezone
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.auth import get_current_user, require_judge
from app.models.user import User
from app.models.team import TeamMember
from app.models.challenge import Challenge
from app.models.submission import Submission
from app.schemas.submission import SubmissionInput, SubmissionDetail

router = APIRouter(prefix="/submissions", tags=["Submissions"])


@router.get("/my", response_model=SubmissionDetail)
def get_my_submission(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get the current team's submission (draft or submitted)."""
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

    # Check challenge deadline
    challenge = db.query(Challenge).filter(Challenge.is_active == True).first()
    now = datetime.now(timezone.utc)
    if challenge:
        deadline = challenge.deadline_at
        if deadline.tzinfo is None:
            deadline = deadline.replace(tzinfo=timezone.utc)
        if now > deadline and current_user.role not in ("organizer", "admin"):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="El tiempo límite para enviar o modificar entregas ha finalizado.",
            )

    submission = db.query(Submission).filter(Submission.team_id == membership.team_id).first()
    arch_url = str(sub_data.architecture_url or sub_data.repo_url or "").strip()
    if not submission:
        submission = Submission(
            team_id=membership.team_id,
            project_name=sub_data.project_name.strip(),
            summary=sub_data.summary.strip(),
            repo_url=str(sub_data.repo_url).strip(),
            demo_url=str(sub_data.demo_url).strip() if sub_data.demo_url else None,
            cloud_services=sub_data.cloud_services.strip(),
            architecture_url=arch_url,
            status=sub_data.status,
            submitted_at=now if sub_data.status == "submitted" else None,
        )
        db.add(submission)
    else:
        submission.project_name = sub_data.project_name.strip()
        submission.summary = sub_data.summary.strip()
        submission.repo_url = str(sub_data.repo_url).strip()
        submission.demo_url = str(sub_data.demo_url).strip() if sub_data.demo_url else None
        submission.cloud_services = sub_data.cloud_services.strip()
        submission.architecture_url = arch_url
        submission.status = sub_data.status
        if sub_data.status == "submitted" and not submission.submitted_at:
            submission.submitted_at = now

    db.commit()
    db.refresh(submission)
    return submission


@router.get("/all", response_model=List[SubmissionDetail])
def list_all_submissions(
    current_user: User = Depends(require_judge),
    db: Session = Depends(get_db),
):
    """List all submissions (accessible to judges and organizers)."""
    return db.query(Submission).filter(Submission.status == "submitted").all()
