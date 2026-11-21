"""Submission Pydantic schemas."""
from typing import Optional, Literal
from uuid import UUID
from pydantic import BaseModel, HttpUrl, ConfigDict
from app.schemas._types import UtcDateTime


class TeamBasic(BaseModel):
    id: UUID
    name: str

    model_config = ConfigDict(from_attributes=True)


class SubmissionInput(BaseModel):
    project_name: str
    summary: str
    repo_url: str
    demo_url: Optional[str] = None
    cloud_services: str
    architecture_url: Optional[str] = ""
    status: Literal["draft", "submitted"] = "draft"


class SubmissionDetail(SubmissionInput):
    id: UUID
    team_id: UUID
    team: Optional[TeamBasic] = None
    architecture_url: Optional[str] = ""
    auto_submitted: bool = False
    is_locked: bool = False
    submitted_at: Optional[UtcDateTime] = None
    created_at: UtcDateTime
    updated_at: UtcDateTime

    model_config = ConfigDict(from_attributes=True)
