"""User Pydantic schemas."""
from typing import Optional
from uuid import UUID
from pydantic import BaseModel, EmailStr, ConfigDict
from app.schemas._types import UtcDateTime


class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    university: Optional[str] = None


class UserCreate(UserBase):
    firebase_uid: str


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    university: Optional[str] = None
    github_login: Optional[str] = None


class UserProfile(UserBase):
    id: UUID
    github_login: Optional[str] = None
    role: str
    qr_code_hash: str
    checked_in: bool
    checked_in_at: Optional[UtcDateTime] = None
    created_at: UtcDateTime

    model_config = ConfigDict(from_attributes=True)
