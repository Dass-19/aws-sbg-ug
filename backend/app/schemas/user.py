"""User Pydantic schemas."""
from typing import Literal, Optional
from uuid import UUID
from pydantic import BaseModel, EmailStr, ConfigDict
from app.schemas._types import UtcDateTime

ParticipantType = Literal["student", "professional", "both"]


class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    participant_type: Optional[ParticipantType] = None
    university: Optional[str] = None
    career: Optional[str] = None
    job_role: Optional[str] = None
    company: Optional[str] = None
    phone: Optional[str] = None
    social_url: Optional[str] = None


class UserCreate(UserBase):
    firebase_uid: str


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    participant_type: Optional[ParticipantType] = None
    university: Optional[str] = None
    career: Optional[str] = None
    job_role: Optional[str] = None
    company: Optional[str] = None
    phone: Optional[str] = None
    social_url: Optional[str] = None
    github_login: Optional[str] = None


class UserProfile(UserBase):
    id: UUID
    github_login: Optional[str] = None
    role: str
    qr_code_hash: str
    checked_in: bool
    checked_in_at: Optional[UtcDateTime] = None
    created_at: UtcDateTime
    profile_completed: bool = False

    model_config = ConfigDict(from_attributes=True)
