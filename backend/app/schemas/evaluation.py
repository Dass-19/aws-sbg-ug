"""Evaluation and Score Pydantic schemas."""
from typing import List, Optional
from uuid import UUID
from pydantic import BaseModel, ConfigDict, Field
from app.schemas._types import UtcDateTime


class CriteriaDetail(BaseModel):
    id: UUID
    name: str
    description: Optional[str] = None
    weight: float
    max_score: int
    display_order: int

    model_config = ConfigDict(from_attributes=True)


class BatchScoreItem(BaseModel):
    criterion_id: UUID
    score: int = Field(ge=1, le=10)
    feedback: Optional[str] = None


class BatchScoreInput(BaseModel):
    scores: List[BatchScoreItem]


class ScoreDetail(BaseModel):
    criterion_id: UUID
    score: int
    feedback: Optional[str] = None


class BatchScoreResult(BaseModel):
    submission_id: UUID
    judge_id: UUID
    judge_score: float
    scores: List[ScoreDetail]


class EvaluationStats(BaseModel):
    total_teams: int
    submitted_projects: int
    evaluated_projects: int
    pending_projects: int


class TeamRank(BaseModel):
    rank: int
    team_id: UUID
    team_name: str
    project_name: str
    final_score: float
    judges_complete: int
    judges_partial: int
    auto_submitted: bool
    tied_with_previous: bool


class JudgeStatusItem(BaseModel):
    judge_id: UUID
    full_name: str
    completed: int
    partial: int
    pending: int


class SubmissionStatusItem(BaseModel):
    submission_id: UUID
    team_name: str
    project_name: str
    auto_submitted: bool
    judges_complete: int
    judges_partial: int


class JudgesStatus(BaseModel):
    generated_at: UtcDateTime
    deadline_at: UtcDateTime
    criteria_count: int
    submissions_total: int
    submissions_page: int = 1
    submissions_page_size: int = 10
    submissions_total_pages: int = 1
    judges: List[JudgeStatusItem]
    submissions: List[SubmissionStatusItem]
