"""Team Pydantic schemas."""
from datetime import datetime
from typing import List, Optional
from uuid import UUID
from pydantic import BaseModel, ConfigDict
from app.schemas.user import UserProfile


class TeamCreate(BaseModel):
    name: str


class TeamJoin(BaseModel):
    invite_code: str


class TeamMemberDetail(BaseModel):
    id: UUID
    user: UserProfile
    joined_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TeamDetail(BaseModel):
    id: UUID
    name: str
    invite_code: str
    leader_id: UUID
    created_at: datetime
    members: List[TeamMemberDetail] = []

    model_config = ConfigDict(from_attributes=True)
