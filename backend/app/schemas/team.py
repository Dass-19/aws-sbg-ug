"""Team Pydantic schemas."""
from typing import List, Optional
from uuid import UUID
from pydantic import BaseModel, ConfigDict
from app.schemas._types import UtcDateTime


class TeamCreate(BaseModel):
    name: str


class TeamJoin(BaseModel):
    invite_code: str


class TeamMemberPublic(BaseModel):
    id: UUID
    full_name: str
    university: Optional[str] = None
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
