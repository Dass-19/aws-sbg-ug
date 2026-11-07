"""Funcion Lambda de migraciones Alembic (ADR-009).

Se invoca desde el workflow de despliegue (aws lambda invoke) porque la base
vive en subredes aisladas y el runner de GitHub no la alcanza.
Evento: {"action": "upgrade" | "current", "revision": "head"}.
"""
import os
from pathlib import Path

from app import lambda_bootstrap  # noqa: F401  (define DATABASE_URL)
from alembic import command
from alembic.config import Config

_ROOT = Path(__file__).resolve().parent.parent


def handler(event, context):
    event = event or {}
    action = event.get("action", "upgrade")
    revision = event.get("revision", "head")

    cfg = Config(str(_ROOT / "alembic.ini"))
    cfg.set_main_option("script_location", str(_ROOT / "alembic"))
    # alembic.ini trae una URL local fija; se sobrescribe. '%' se escapa por configparser.
    cfg.set_main_option("sqlalchemy.url", os.environ["DATABASE_URL"].replace("%", "%%"))

    if action == "upgrade":
        command.upgrade(cfg, revision)
    elif action == "current":
        command.current(cfg, verbose=True)
    else:
        raise ValueError(f"Accion no soportada: {action}")
    return {"status": "ok", "action": action, "revision": revision}
