"""Submission Pydantic schemas."""
from datetime import datetime
from typing import Optional, Literal
from uuid import UUID
from pydantic import BaseModel, HttpUrl, ConfigDict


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
    submitted_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
