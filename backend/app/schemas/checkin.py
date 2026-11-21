"""Check-in Pydantic schemas."""
from typing import List, Optional
from pydantic import BaseModel
from app.schemas._types import UtcDateTime
from app.schemas.user import UserProfile


class CheckinInput(BaseModel):
    qr_hash: str


class CheckinResult(BaseModel):
    success: bool
    already_checked_in: bool
    user: UserProfile
    team_name: Optional[str] = None
    timestamp: UtcDateTime


class RegisteredParticipantsPage(BaseModel):
    items: List[CheckinResult]
    total: int
    page: int
    page_size: int
    total_pages: int
