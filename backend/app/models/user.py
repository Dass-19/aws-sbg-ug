"""User and Member models."""
import secrets
from sqlalchemy import Column, String, Boolean, DateTime
from sqlalchemy.orm import relationship
from app.core import event
from app.core.database import Base
from app.models.guid import GUID, generate_uuid7


def generate_qr_hash() -> str:
    """Generate a secure 32-character hexadecimal QR verification hash."""
    return secrets.token_hex(16)


VALID_PARTICIPANT_TYPES = frozenset({"student", "professional", "both"})


class User(Base):
    __tablename__ = "users"

    id = Column(GUID, primary_key=True, default=generate_uuid7)
    firebase_uid = Column(String(128), unique=True, nullable=False, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    full_name = Column(String(255), nullable=False)
    participant_type = Column(String(24), nullable=True)  # 'student', 'professional', 'both'
    university = Column(String(255), nullable=True)
    career = Column(String(160), nullable=True)
    job_role = Column(String(160), nullable=True)
    company = Column(String(160), nullable=True)
    phone = Column(String(32), nullable=True)
    social_url = Column(String(255), nullable=True)
    github_login = Column(String(64), nullable=True)
    role = Column(String(32), nullable=False, default="participant")  # 'participant', 'judge', 'organizer', 'admin'
    disabled = Column(Boolean, nullable=False, default=False)
    qr_code_hash = Column(String(64), unique=True, nullable=False, default=generate_qr_hash, index=True)
    checked_in = Column(Boolean, nullable=False, default=False)
    checked_in_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: event.utcnow())

    # Relationships
    team_membership = relationship("TeamMember", back_populates="user", uselist=False)
    scores_given = relationship("Score", back_populates="judge")

    @property
    def profile_completed(self) -> bool:
        """Whether the participant has provided all required registration profile fields."""
        if not (self.full_name and self.full_name.strip()):
            return False
        if self.participant_type not in VALID_PARTICIPANT_TYPES:
            return False
        if self.participant_type in {"student", "both"} and not (self.university and self.university.strip()):
            return False
        if self.participant_type in {"professional", "both"} and not (self.job_role and self.job_role.strip()):
            return False
        digits = "".join(ch for ch in (self.phone or "") if ch.isdigit())
        if len(digits) < 7:
            return False
        if not (self.social_url and self.social_url.strip()):
            return False
        return True
