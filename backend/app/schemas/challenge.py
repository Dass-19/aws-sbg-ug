"""Challenge Pydantic schemas."""
from typing import Optional
from uuid import UUID
from pydantic import BaseModel, ConfigDict
from app.schemas._types import UtcDateTime


class ChallengeDetail(BaseModel):
    id: UUID
    title: str
    slug: str
    description: str
    rules: Optional[str] = None
    release_at: UtcDateTime
    deadline_at: UtcDateTime
    is_unlocked: bool

    model_config = ConfigDict(from_attributes=True)
