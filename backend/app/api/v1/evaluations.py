"""Evaluation, Jury Rubrics, Batch Scoring, Judges Status, and Live Podium endpoints."""
from collections import defaultdict
from datetime import datetime, timezone
from decimal import Decimal
import math
from typing import Dict, List
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import func, or_
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from app.core import event
from app.core.auth import require_judge, require_organizer
from app.core.database import get_db
from app.models.evaluation import EvaluationCriteria, Score
from app.models.submission import Submission
from app.models.team import Team
from app.models.user import User
from app.schemas.evaluation import (
    BatchScoreInput,
    BatchScoreResult,
    CriteriaDetail,
    EvaluationStats,
    JudgesStatus,
    JudgeStatusItem,
    ScoreDetail,
    SubmissionStatusItem,
    TeamRank,
)

router = APIRouter(prefix="/evaluations", tags=["Evaluations & Live Podium"])


def _as_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


@router.get("/stats", response_model=EvaluationStats)
def get_evaluation_stats(
    current_user: User = Depends(require_judge),
    db: Session = Depends(get_db),
):
    """Get real-time evaluation KPIs for jury overview (complete evaluations only)."""
    event.finalize_expired_drafts(db)
    total_teams = db.query(Team).count()
    submitted_count = db.query(Submission).filter(Submission.status == "submitted").count()
    criteria_ids = [row[0] for row in db.query(EvaluationCriteria.id).all()]
    criteria_count = len(criteria_ids)

    evaluated_count = 0
    if criteria_count > 0 and submitted_count > 0:
        complete_pairs = (
            db.query(Score.submission_id)
            .join(Submission, Submission.id == Score.submission_id)
            .filter(
                Submission.status == "submitted",
                Score.criterion_id.in_(criteria_ids),
            )
            .group_by(Score.submission_id, Score.judge_id)
            .having(func.count(func.distinct(Score.criterion_id)) == criteria_count)
            .all()
        )
        evaluated_count = len({row[0] for row in complete_pairs})

    pending_count = max(0, submitted_count - evaluated_count)

    return EvaluationStats(
        total_teams=total_teams,
        submitted_projects=submitted_count,
        evaluated_projects=evaluated_count,
        pending_projects=pending_count,
    )


@router.get("/criteria", response_model=List[CriteriaDetail])
def get_evaluation_criteria(
    current_user: User = Depends(require_judge),
    db: Session = Depends(get_db),
):
    """Get list of weighted evaluation criteria for juries."""
    return (
        db.query(EvaluationCriteria)
        .order_by(EvaluationCriteria.display_order.asc(), EvaluationCriteria.id.asc())
        .all()
    )


def _apply_batch_scores(
    db: Session,
    submission_id: UUID,
    judge_id: UUID,
    scores_payload,
    now: datetime,
) -> None:
    """Upsert ORM Score rows for a judge/submission pair."""
    existing_scores = {
        row.criterion_id: row
        for row in db.query(Score)
        .filter(
            Score.submission_id == submission_id,
            Score.judge_id == judge_id,
        )
        .all()
    }
    for item in scores_payload:
        entry = existing_scores.get(item.criterion_id)
        if entry:
            entry.score = item.score
            entry.feedback = item.feedback
            entry.updated_at = now
        else:
            db.add(
                Score(
                    submission_id=submission_id,
                    judge_id=judge_id,
                    criterion_id=item.criterion_id,
                    score=item.score,
                    feedback=item.feedback,
                    created_at=now,
                    updated_at=now,
                )
            )


@router.put(
    "/submissions/{submission_id}/scores",
    response_model=BatchScoreResult,
    status_code=status.HTTP_200_OK,
)
def submit_judge_scores_batch(
    submission_id: UUID,
    payload: BatchScoreInput,
    current_judge: User = Depends(require_judge),
    db: Session = Depends(get_db),
):
    """Persist a judge's complete rubric evaluation for a submission in one atomic transaction."""
    event.finalize_expired_drafts(db)

    submission = (
        db.query(Submission)
        .filter(Submission.id == submission_id)
        .with_for_update()
        .first()
    )
    if not submission:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Entrega de proyecto no encontrada.",
        )
    if submission.status != "submitted":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Solo se pueden calificar proyectos que hayan finalizado su entrega oficial.",
        )

    criteria = (
        db.query(EvaluationCriteria)
        .order_by(EvaluationCriteria.display_order.asc(), EvaluationCriteria.id.asc())
        .all()
    )
    if not criteria:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="No hay criterios de evaluación configurados.",
        )

    seen_ids = set()
    duplicate_ids = []
    for item in payload.scores:
        if item.criterion_id in seen_ids and item.criterion_id not in duplicate_ids:
            duplicate_ids.append(item.criterion_id)
        seen_ids.add(item.criterion_id)

    if duplicate_ids:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Criterios repetidos en la evaluación: {[str(cid) for cid in duplicate_ids]}",
        )

    expected_ids = {c.id for c in criteria}
    missing = sorted(str(cid) for cid in (expected_ids - seen_ids))
    extra = sorted(str(cid) for cid in (seen_ids - expected_ids))
    if missing or extra:
        parts = []
        if missing:
            parts.append(f"faltantes={missing}")
        if extra:
            parts.append(f"sobrantes={extra}")
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"La rúbrica debe incluir todos los criterios exactamente una vez ({', '.join(parts)}).",
        )

    now = event.utcnow()
    _apply_batch_scores(db, submission_id, current_judge.id, payload.scores, now)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        db.query(Submission).filter(Submission.id == submission_id).with_for_update().first()
        _apply_batch_scores(db, submission_id, current_judge.id, payload.scores, now)
        try:
            db.commit()
        except IntegrityError:
            db.rollback()
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Conflicto de concurrencia al guardar calificaciones. Reintenta.",
            )
    except Exception:
        db.rollback()
        raise

    item_by_cid = {item.criterion_id: item for item in payload.scores}
    total_weight = sum(Decimal(str(c.weight)) for c in criteria)
    weighted_sum = sum(
        Decimal(item_by_cid[c.id].score) * Decimal(str(c.weight))
        for c in criteria
    )
    judge_score = float(round(weighted_sum / total_weight, 2)) if total_weight > 0 else 0.0

    ordered_scores = [
        ScoreDetail(
            criterion_id=c.id,
            score=item_by_cid[c.id].score,
            feedback=item_by_cid[c.id].feedback,
        )
        for c in criteria
    ]

    return BatchScoreResult(
        submission_id=submission_id,
        judge_id=current_judge.id,
        judge_score=judge_score,
        scores=ordered_scores,
    )


@router.get("/podium", response_model=List[TeamRank])
def get_live_podium(
    current_user: User = Depends(require_judge),
    db: Session = Depends(get_db),
):
    """Calculate and return the deterministic leaderboard from complete judge evaluations."""
    event.finalize_expired_drafts(db)

    criteria = (
        db.query(EvaluationCriteria)
        .order_by(EvaluationCriteria.display_order.asc(), EvaluationCriteria.id.asc())
        .all()
    )
    if not criteria:
        return []

    weight_map: Dict[UUID, Decimal] = {c.id: Decimal(str(c.weight)) for c in criteria}
    total_weight = sum(weight_map.values())
    criteria_ids = set(weight_map.keys())
    criteria_count = len(criteria_ids)
    if total_weight <= 0 or criteria_count == 0:
        return []

    submissions = (
        db.query(Submission)
        .join(Team, Team.id == Submission.team_id)
        .options(joinedload(Submission.team))
        .filter(Submission.status == "submitted")
        .order_by(Submission.submitted_at.asc(), Team.name.asc(), Submission.id.asc())
        .all()
    )
    if not submissions:
        return []

    sub_ids = [s.id for s in submissions]
    all_scores = (
        db.query(Score)
        .filter(
            Score.submission_id.in_(sub_ids),
            Score.criterion_id.in_(criteria_ids),
        )
        .all()
    )

    by_submission_judge: Dict[UUID, Dict[UUID, Dict[UUID, int]]] = defaultdict(lambda: defaultdict(dict))
    for s in all_scores:
        by_submission_judge[s.submission_id][s.judge_id][s.criterion_id] = s.score

    entries = []
    for sub in submissions:
        judge_map = by_submission_judge.get(sub.id)
        if not judge_map:
            continue

        complete_judge_scores: List[Decimal] = []
        partial_count = 0

        for crit_scores in judge_map.values():
            if len(crit_scores) == criteria_count:
                weighted = sum(
                    Decimal(crit_scores[cid]) * weight_map[cid]
                    for cid in criteria_ids
                ) / total_weight
                complete_judge_scores.append(weighted)
            elif len(crit_scores) > 0:
                partial_count += 1

        if not complete_judge_scores:
            continue

        final_score_raw = sum(complete_judge_scores) / Decimal(len(complete_judge_scores))
        submitted_ts = _as_utc(sub.submitted_at or sub.created_at)

        entries.append(
            {
                "team_id": sub.team.id,
                "team_name": sub.team.name,
                "project_name": sub.project_name,
                "final_score_raw": final_score_raw,
                "judges_complete": len(complete_judge_scores),
                "judges_partial": partial_count,
                "auto_submitted": bool(sub.auto_submitted),
                "submitted_at_utc": submitted_ts,
            }
        )

    entries.sort(
        key=lambda e: (
            -e["final_score_raw"],
            -e["judges_complete"],
            e["submitted_at_utc"],
            e["team_name"].lower(),
            str(e["team_id"]),
        )
    )

    ranks: List[TeamRank] = []
    prev_rounded: Decimal | None = None
    for idx, entry in enumerate(entries):
        rounded_score = round(entry["final_score_raw"], 2)
        tied = prev_rounded is not None and rounded_score == prev_rounded
        prev_rounded = rounded_score

        ranks.append(
            TeamRank(
                rank=idx + 1,
                team_id=entry["team_id"],
                team_name=entry["team_name"],
                project_name=entry["project_name"],
                final_score=float(rounded_score),
                judges_complete=entry["judges_complete"],
                judges_partial=entry["judges_partial"],
                auto_submitted=entry["auto_submitted"],
                tied_with_previous=tied,
            )
        )

    return ranks


@router.get("/judges/status", response_model=JudgesStatus)
def get_judges_status(
    response: Response,
    page: int = Query(1, ge=1, description="Página de entregas (1-indexed)"),
    page_size: int = Query(10, ge=1, le=100, description="Entregas por página"),
    current_organizer: User = Depends(require_organizer),
    db: Session = Depends(get_db),
):
    """Return uncached grading progress per judge and per submitted project."""
    response.headers["Cache-Control"] = "no-store"

    now = _as_utc(event.utcnow())
    event.finalize_expired_drafts(db, now=now)

    challenge = event.get_event_challenge(db)
    deadline_at = (
        _as_utc(challenge.deadline_at)
        if challenge
        else event.EVENT_DEADLINE_AT.astimezone(timezone.utc)
    )

    criteria_ids = [
        row[0]
        for row in db.query(EvaluationCriteria.id)
        .order_by(EvaluationCriteria.display_order.asc(), EvaluationCriteria.id.asc())
        .all()
    ]
    criteria_count = len(criteria_ids)

    submissions = (
        db.query(Submission)
        .join(Team, Team.id == Submission.team_id)
        .options(joinedload(Submission.team))
        .filter(Submission.status == "submitted")
        .order_by(Submission.submitted_at.asc(), Team.name.asc(), Submission.id.asc())
        .all()
    )
    submissions_total = len(submissions)

    agg_rows = []
    if criteria_count > 0 and submissions_total > 0:
        agg_rows = (
            db.query(
                Score.submission_id,
                Score.judge_id,
                func.count(func.distinct(Score.criterion_id)).label("scored_count"),
            )
            .join(Submission, Submission.id == Score.submission_id)
            .filter(
                Submission.status == "submitted",
                Score.criterion_id.in_(criteria_ids),
            )
            .group_by(Score.submission_id, Score.judge_id)
            .all()
        )

    judge_completed: Dict[UUID, int] = defaultdict(int)
    judge_partial: Dict[UUID, int] = defaultdict(int)
    sub_complete: Dict[UUID, int] = defaultdict(int)
    sub_partial: Dict[UUID, int] = defaultdict(int)
    scoring_user_ids = set()

    for row in agg_rows:
        scoring_user_ids.add(row.judge_id)
        if row.scored_count >= criteria_count:
            judge_completed[row.judge_id] += 1
            sub_complete[row.submission_id] += 1
        elif row.scored_count > 0:
            judge_partial[row.judge_id] += 1
            sub_partial[row.submission_id] += 1

    user_filter = User.role == "judge"
    if scoring_user_ids:
        user_filter = or_(user_filter, User.id.in_(scoring_user_ids))

    judge_users = (
        db.query(User)
        .filter(user_filter)
        .order_by(User.full_name.asc(), User.id.asc())
        .all()
    )

    judge_items = []
    for u in judge_users:
        comp = judge_completed[u.id]
        part = judge_partial[u.id]
        pend = max(0, submissions_total - comp - part)
        judge_items.append(
            JudgeStatusItem(
                judge_id=u.id,
                full_name=u.full_name,
                completed=comp,
                partial=part,
                pending=pend,
            )
        )

    total_pages = max(1, math.ceil(submissions_total / page_size)) if submissions_total > 0 else 1
    safe_page = min(page, total_pages)
    start_idx = (safe_page - 1) * page_size
    paged_submissions = submissions[start_idx : start_idx + page_size]

    submission_items = [
        SubmissionStatusItem(
            submission_id=sub.id,
            team_name=sub.team.name,
            project_name=sub.project_name,
            auto_submitted=bool(sub.auto_submitted),
            judges_complete=sub_complete[sub.id],
            judges_partial=sub_partial[sub.id],
        )
        for sub in paged_submissions
    ]

    return JudgesStatus(
        generated_at=now,
        deadline_at=deadline_at,
        criteria_count=criteria_count,
        submissions_total=submissions_total,
        submissions_page=safe_page,
        submissions_page_size=page_size,
        submissions_total_pages=total_pages,
        judges=judge_items,
        submissions=submission_items,
    )
