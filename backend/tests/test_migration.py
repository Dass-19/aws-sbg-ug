"""Test Alembic migration execution."""
import os
import tempfile
from pathlib import Path
import pytest
from alembic.config import Config
from alembic import command


def test_alembic_upgrade_and_downgrade():
    """Verify that Alembic migrations run cleanly up and down."""
    with tempfile.NamedTemporaryFile(suffix=".db", delete=False) as tmp_db:
        tmp_db_path = tmp_db.name

    try:
        sqlite_url = f"sqlite:///{tmp_db_path}"
        ini_path = Path(__file__).resolve().parent.parent / "alembic.ini"
        cfg = Config(str(ini_path))
        cfg.set_main_option("sqlalchemy.url", sqlite_url)

        # Upgrade to head
        command.upgrade(cfg, "head")

        # Downgrade to base
        command.downgrade(cfg, "base")

        # Upgrade again to ensure idempotency
        command.upgrade(cfg, "head")
    finally:
        if os.path.exists(tmp_db_path):
            os.remove(tmp_db_path)
