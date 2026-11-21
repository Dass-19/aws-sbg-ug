"""Challenge model."""
from datetime import timezone
from sqlalchemy import Column, String, Text, Boolean, DateTime
from app.core import event
from app.core.database import Base
from app.models.guid import GUID, generate_uuid7


class Challenge(Base):
    __tablename__ = "challenges"

    id = Column(GUID, primary_key=True, default=generate_uuid7)
    title = Column(String(255), nullable=False)
    slug = Column(String(128), unique=True, nullable=False, index=True)
    description = Column(Text, nullable=False)
    rules = Column(Text, nullable=True)
    release_at = Column(DateTime(timezone=True), nullable=False)
    deadline_at = Column(DateTime(timezone=True), nullable=False)
    is_active = Column(Boolean, nullable=False, default=True)

    @property
    def is_unlocked(self) -> bool:
        """True if the challenge release time has already passed."""
        if not self.release_at:
            return False
        release = self.release_at
        if release.tzinfo is None:
            release = release.replace(tzinfo=timezone.utc)
        now = event.utcnow()
        if now.tzinfo is None:
            now = now.replace(tzinfo=timezone.utc)
        return now >= release
