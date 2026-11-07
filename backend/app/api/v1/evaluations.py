"""Evaluation, Jury Rubrics, and Live Podium endpoints."""
from typing import List, Dict
from uuid import UUID
from collections import defaultdict
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.core.auth import get_current_user, require_judge
from app.models.user import User
from app.models.team import Team
from app.models.submission import Submission
from app.models.evaluation import EvaluationCriteria, Score
from app.schemas.evaluation import CriteriaDetail, ScoreInput, TeamRank

router = APIRouter(prefix="/evaluations", tags=["Evaluations & Live Podium"])

DEFAULT_CRITERIA = [
    {"name": "Innovación y Originalidad", "description": "Propuesta de valor única y creatividad técnica", "weight": 0.25, "display_order": 1},
    {"name": "Arquitectura Cloud AWS", "description": "Uso efectivo de servicios Serverless, IA o Cloud AWS", "weight": 0.35, "display_order": 2},
    {"name": "Viabilidad e Impacto", "description": "Aplicabilidad en el mundo real y resolución del reto", "weight": 0.20, "display_order": 3},
    {"name": "Pitch y Demostración", "description": "Claridad de la presentación y funcionamiento de la demo", "weight": 0.20, "display_order": 4},
]


def seed_default_criteria_if_empty(db: Session):
    """Seed initial evaluation rubric criteria if not present."""
    count = db.query(EvaluationCriteria).count()
    if count == 0:
        for c in DEFAULT_CRITERIA:
            db.add(EvaluationCriteria(
                name=c["name"],
                description=c["description"],
                weight=c["weight"],
                max_score=10,
                display_order=c["display_order"],
            ))
        db.commit()


@router.get("/stats")
def get_evaluation_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get real-time evaluation KPIs for jury overview."""
    total_teams = db.query(Team).count()
    submitted_count = db.query(Submission).filter(Submission.status == "submitted").count()
    evaluated_count = (
        db.query(Score.submission_id)
        .join(Submission, Submission.id == Score.submission_id)
        .filter(Submission.status == "submitted")
        .distinct()
        .count()
    )
    pending_count = max(0, submitted_count - evaluated_count)

    return {
        "total_teams": total_teams,
        "submitted_projects": submitted_count,
        "evaluated_projects": evaluated_count,
        "pending_projects": pending_count,
    }


@router.get("/criteria", response_model=List[CriteriaDetail])
def get_evaluation_criteria(
    db: Session = Depends(get_db),
):
    """Get list of weighted evaluation criteria for juries."""
    seed_default_criteria_if_empty(db)
    return db.query(EvaluationCriteria).order_by(EvaluationCriteria.display_order.asc()).all()


@router.post("/score", status_code=status.HTTP_200_OK)
def submit_judge_score(
    score_data: ScoreInput,
    current_judge: User = Depends(require_judge),
    db: Session = Depends(get_db),
):
    """Submit or update a judge's score for a specific criterion (1 to 10)."""
    # Verify submission exists and is submitted
    submission = db.query(Submission).filter(Submission.id == score_data.submission_id).first()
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

    # Verify criterion exists
    criterion = db.query(EvaluationCriteria).filter(EvaluationCriteria.id == score_data.criterion_id).first()
    if not criterion:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Criterio de evaluación no encontrado.",
        )

    # Upsert score
    score_entry = db.query(Score).filter(
        Score.submission_id == score_data.submission_id,
        Score.judge_id == current_judge.id,
        Score.criterion_id == score_data.criterion_id,
    ).first()

    if not score_entry:
        score_entry = Score(
            submission_id=score_data.submission_id,
            judge_id=current_judge.id,
            criterion_id=score_data.criterion_id,
            score=score_data.score,
            feedback=score_data.feedback,
        )
        db.add(score_entry)
    else:
        score_entry.score = score_data.score
        score_entry.feedback = score_data.feedback

    db.commit()
    return {"message": "Calificación registrada exitosamente", "score": score_data.score}


@router.get("/podium", response_model=List[TeamRank])
def get_live_podium(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Calculate and return the consolidated leaderboard / podium."""
    criteria_map = {c.id: float(c.weight) for c in db.query(EvaluationCriteria).all()}
    submissions = db.query(Submission).filter(Submission.status == "submitted").all()

    ranks: List[TeamRank] = []

    for sub in submissions:
        scores = db.query(Score).filter(Score.submission_id == sub.id).all()
        if not scores:
            continue

        # Group scores by judge
        scores_by_judge = defaultdict(dict)
        for s in scores:
            weight = criteria_map.get(s.criterion_id, 1.0)
            scores_by_judge[s.judge_id][s.criterion_id] = s.score * weight

        # Each judge gives a weighted sum (out of 10)
        judge_totals = [sum(crit_scores.values()) for crit_scores in scores_by_judge.values()]
        final_avg = round(sum(judge_totals) / len(judge_totals), 2) if judge_totals else 0.0

        ranks.append(TeamRank(
            rank=0,  # to be computed after sorting
            team_id=sub.team.id,
            team_name=sub.team.name,
            project_name=sub.project_name,
            final_score=final_avg,
            scores_count=len(scores),
        ))

    # Sort descending by final_score
    ranks.sort(key=lambda r: r.final_score, reverse=True)

    # Assign rank numbers
    for i, r in enumerate(ranks):
        r.rank = i + 1

    return ranks
