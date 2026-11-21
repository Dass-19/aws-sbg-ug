"""Evaluation Criteria and Score models."""
from sqlalchemy import Column, String, Text, Integer, Numeric, DateTime, ForeignKey, UniqueConstraint, CheckConstraint
from sqlalchemy.orm import relationship
from app.core import event
from app.core.database import Base
from app.models.guid import GUID, generate_uuid7


class EvaluationCriteria(Base):
    __tablename__ = "evaluation_criteria"

    id = Column(GUID, primary_key=True, default=generate_uuid7)
    name = Column(String(120), nullable=False)
    description = Column(Text, nullable=True)
    weight = Column(Numeric(3, 2), nullable=False, default=1.0)  # e.g., 0.25 (25%)
    max_score = Column(Integer, nullable=False, default=10)
    display_order = Column(Integer, nullable=False, default=0)

    # Relationships
    scores = relationship("Score", back_populates="criterion")

    __table_args__ = (
        UniqueConstraint("name", name="uq_evaluation_criteria_name"),
    )


class Score(Base):
    __tablename__ = "scores"

    id = Column(GUID, primary_key=True, default=generate_uuid7)
    submission_id = Column(GUID, ForeignKey("submissions.id", ondelete="CASCADE"), nullable=False, index=True)
    judge_id = Column(GUID, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    criterion_id = Column(GUID, ForeignKey("evaluation_criteria.id", ondelete="CASCADE"), nullable=False, index=True)
    score = Column(Integer, nullable=False)
    feedback = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: event.utcnow())
    updated_at = Column(DateTime(timezone=True), default=lambda: event.utcnow(), onupdate=lambda: event.utcnow())

    # Relationships
    submission = relationship("Submission", back_populates="scores")
    judge = relationship("User", back_populates="scores_given")
    criterion = relationship("EvaluationCriteria", back_populates="scores")

    __table_args__ = (
        UniqueConstraint("submission_id", "judge_id", "criterion_id", name="uq_submission_judge_criterion"),
        CheckConstraint("score >= 1 AND score <= 10", name="chk_score_range_1_to_10"),
    )
