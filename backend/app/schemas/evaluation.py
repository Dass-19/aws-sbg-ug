"""Evaluation and Score Pydantic schemas."""
from datetime import datetime
from typing import Optional, List
from uuid import UUID
from pydantic import BaseModel, Field, ConfigDict


class CriteriaDetail(BaseModel):
    id: UUID
    name: str
    description: Optional[str] = None
    weight: float
    max_score: int
    display_order: int

    model_config = ConfigDict(from_attributes=True)


class ScoreInput(BaseModel):
    submission_id: UUID
    criterion_id: UUID
    score: int = Field(ge=1, le=10)
    feedback: Optional[str] = None


class TeamRank(BaseModel):
    rank: int
    team_id: UUID
    team_name: str
    project_name: str
    final_score: float
    scores_count: int
