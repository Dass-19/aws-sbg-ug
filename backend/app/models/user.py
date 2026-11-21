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


class User(Base):
    __tablename__ = "users"

    id = Column(GUID, primary_key=True, default=generate_uuid7)
    firebase_uid = Column(String(128), unique=True, nullable=False, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    full_name = Column(String(255), nullable=False)
    university = Column(String(255), nullable=True)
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
