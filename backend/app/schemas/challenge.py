"""Challenge Pydantic schemas."""
from datetime import datetime
from typing import Optional
from uuid import UUID
from pydantic import BaseModel, ConfigDict


class ChallengeDetail(BaseModel):
    id: UUID
    title: str
    slug: str
    description: str
    rules: Optional[str] = None
    release_at: datetime
    deadline_at: datetime
    is_unlocked: bool

    model_config = ConfigDict(from_attributes=True)
