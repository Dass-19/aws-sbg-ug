"""Team Pydantic schemas."""
from typing import List, Literal, Optional
from uuid import UUID
from pydantic import BaseModel, ConfigDict
from app.schemas._types import UtcDateTime


class RegistrationStatusResponse(BaseModel):
    status: Literal["upcoming", "open", "closed"]
    is_open: bool
    opens_at: UtcDateTime
    closes_at: UtcDateTime
    server_time: UtcDateTime


class TeamCreate(BaseModel):
    name: str


class TeamJoin(BaseModel):
    invite_code: str


class TeamMemberPublic(BaseModel):
    id: UUID
    full_name: str
    participant_type: Optional[str] = None
    university: Optional[str] = None
    career: Optional[str] = None
    job_role: Optional[str] = None
    company: Optional[str] = None
    social_url: Optional[str] = None
    github_login: Optional[str] = None
    role: str
    checked_in: bool

    model_config = ConfigDict(from_attributes=True)


class TeamMemberDetail(BaseModel):
    id: UUID
    user: TeamMemberPublic
    joined_at: UtcDateTime

    model_config = ConfigDict(from_attributes=True)


class TeamDetail(BaseModel):
    id: UUID
    name: str
    invite_code: str
    leader_id: UUID
    created_at: UtcDateTime
    members: List[TeamMemberDetail] = []

    model_config = ConfigDict(from_attributes=True)
