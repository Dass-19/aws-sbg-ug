"""Event calendar (UTC-05:00), public challenge row, rubric seed, and submission status constraint.

Revision ID: 20261120_0002
Revises: 20261102_0001
Create Date: 2026-11-20 16:00:00

"""
from datetime import timezone
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

from app.core.event import (
    DEFAULT_CRITERIA,
    EVENT_DEADLINE_AT,
    EVENT_RELEASE_AT,
    EVENT_SLUG,
    PUBLIC_TEASER,
    PUBLIC_TITLE,
)
from app.models.guid import GUID, generate_uuid7

# revision identifiers, used by Alembic.
revision: str = "20261120_0002"
down_revision: Union[str, None] = "20261102_0001"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    with op.batch_alter_table("submissions", schema=None) as batch_op:
        batch_op.add_column(
            sa.Column(
                "auto_submitted",
                sa.Boolean(),
                nullable=False,
                server_default=sa.text("false"),
            )
        )
        batch_op.create_check_constraint(
            "chk_submission_status",
            "status IN ('draft', 'submitted')",
        )

    with op.batch_alter_table("evaluation_criteria", schema=None) as batch_op:
        batch_op.create_unique_constraint("uq_evaluation_criteria_name", ["name"])

    conn = op.get_bind()

    criteria_count = conn.execute(sa.text("SELECT COUNT(*) FROM evaluation_criteria")).scalar_one()
    if criteria_count == 0:
        criteria_table = sa.table(
            "evaluation_criteria",
            sa.column("id", GUID()),
            sa.column("name", sa.String(length=120)),
            sa.column("description", sa.Text()),
            sa.column("weight", sa.Numeric(precision=3, scale=2)),
            sa.column("max_score", sa.Integer()),
            sa.column("display_order", sa.Integer()),
        )
        op.bulk_insert(
            criteria_table,
            [
                {
                    "id": generate_uuid7(),
                    "name": c["name"],
                    "description": c["description"],
                    "weight": c["weight"],
                    "max_score": c["max_score"],
                    "display_order": c["display_order"],
                }
                for c in DEFAULT_CRITERIA
            ],
        )

    challenges_table = sa.table(
        "challenges",
        sa.column("id", GUID()),
        sa.column("title", sa.String(length=255)),
        sa.column("slug", sa.String(length=128)),
        sa.column("description", sa.Text()),
        sa.column("rules", sa.Text()),
        sa.column("release_at", sa.DateTime(timezone=True)),
        sa.column("deadline_at", sa.DateTime(timezone=True)),
        sa.column("is_active", sa.Boolean()),
    )
    release_utc = EVENT_RELEASE_AT.astimezone(timezone.utc)
    deadline_utc = EVENT_DEADLINE_AT.astimezone(timezone.utc)

    existing = conn.execute(
        sa.select(challenges_table.c.id).where(challenges_table.c.slug == EVENT_SLUG)
    ).first()
    if existing is None:
        conn.execute(
            challenges_table.insert().values(
                id=generate_uuid7(),
                title=PUBLIC_TITLE,
                slug=EVENT_SLUG,
                description=PUBLIC_TEASER,
                rules=None,
                release_at=release_utc,
                deadline_at=deadline_utc,
                is_active=True,
            )
        )
    else:
        conn.execute(
            challenges_table.update()
            .where(challenges_table.c.slug == EVENT_SLUG)
            .values(
                title=PUBLIC_TITLE,
                description=PUBLIC_TEASER,
                rules=None,
                release_at=release_utc,
                deadline_at=deadline_utc,
            )
        )


def downgrade() -> None:
    conn = op.get_bind()
    challenges_table = sa.table(
        "challenges",
        sa.column("slug", sa.String(length=128)),
        sa.column("title", sa.String(length=255)),
        sa.column("description", sa.Text()),
        sa.column("rules", sa.Text()),
    )
    conn.execute(
        challenges_table.delete().where(
            sa.and_(
                challenges_table.c.slug == EVENT_SLUG,
                challenges_table.c.title == PUBLIC_TITLE,
                challenges_table.c.description == PUBLIC_TEASER,
                challenges_table.c.rules.is_(None),
            )
        )
    )

    with op.batch_alter_table("evaluation_criteria", schema=None) as batch_op:
        batch_op.drop_constraint("uq_evaluation_criteria_name", type_="unique")

    with op.batch_alter_table("submissions", schema=None) as batch_op:
        batch_op.drop_constraint("chk_submission_status", type_="check")
        batch_op.drop_column("auto_submitted")
