"""Team and TeamMember models."""
from datetime import datetime, timezone
import secrets
import string
from sqlalchemy import Column, String, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from app.core.database import Base
from app.models.guid import GUID, generate_uuid7


def generate_invite_code(length: int = 6) -> str:
    """Generate an uppercase alphanumeric code for team invitations."""
    alphabet = string.ascii_uppercase + string.digits
    return "".join(secrets.choice(alphabet) for _ in range(length))


class Team(Base):
    __tablename__ = "teams"

    id = Column(GUID, primary_key=True, default=generate_uuid7)
    name = Column(String(120), unique=True, nullable=False, index=True)
    invite_code = Column(String(8), unique=True, nullable=False, default=generate_invite_code, index=True)
    leader_id = Column(GUID, ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    # Relationships
    leader = relationship("User", foreign_keys=[leader_id])
    members = relationship("TeamMember", back_populates="team", cascade="all, delete-orphan")
    submission = relationship("Submission", back_populates="team", uselist=False, cascade="all, delete-orphan")


class TeamMember(Base):
    __tablename__ = "team_members"

    id = Column(GUID, primary_key=True, default=generate_uuid7)
    team_id = Column(GUID, ForeignKey("teams.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(GUID, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    joined_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    # Relationships
    team = relationship("Team", back_populates="members")
    user = relationship("User", back_populates="team_membership")

    __table_args__ = (
        UniqueConstraint("user_id", name="uq_user_single_team"),
    )
