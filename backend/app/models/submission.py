"""Project Submission model."""
from sqlalchemy import Boolean, CheckConstraint, Column, DateTime, ForeignKey, String, Text, text
from sqlalchemy.orm import relationship
from app.core import event
from app.core.database import Base
from app.models.guid import GUID, generate_uuid7


class Submission(Base):
    __tablename__ = "submissions"

    id = Column(GUID, primary_key=True, default=generate_uuid7)
    team_id = Column(GUID, ForeignKey("teams.id", ondelete="CASCADE"), unique=True, nullable=False, index=True)
    project_name = Column(String(255), nullable=False)
    summary = Column(Text, nullable=False)
    repo_url = Column(String(512), nullable=False)
    demo_url = Column(String(512), nullable=True)
    cloud_services = Column(Text, nullable=False)  # JSON or comma-separated AWS services
    architecture_url = Column(String(512), nullable=False)  # External link: Figma, Drive, GitHub
    status = Column(String(32), nullable=False, default="draft")  # 'draft' | 'submitted'
    auto_submitted = Column(Boolean, nullable=False, default=False, server_default=text("false"))
    submitted_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: event.utcnow())
    updated_at = Column(DateTime(timezone=True), default=lambda: event.utcnow(), onupdate=lambda: event.utcnow())

    # Relationships
    team = relationship("Team", back_populates="submission")
    scores = relationship("Score", back_populates="submission", cascade="all, delete-orphan")

    __table_args__ = (
        CheckConstraint("status IN ('draft', 'submitted')", name="chk_submission_status"),
    )
