"""Funcion Lambda de migraciones Alembic (ADR-009).

Se invoca desde el workflow de despliegue (aws lambda invoke) porque la base
vive en subredes aisladas y el runner de GitHub no la alcanza.
Evento: {"action": "upgrade" | "current" | "load_challenge", "revision": "head"}.
"""
import json
import os
from pathlib import Path

from app import lambda_bootstrap  # noqa: F401  (define DATABASE_URL)
from alembic import command
from alembic.config import Config
from pydantic import ValidationError
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.services.challenge_content import load_challenge_content

_ROOT = Path(__file__).resolve().parent.parent


def _read_secret_string(secret_name: str) -> str:
    import boto3

    response = boto3.client("secretsmanager").get_secret_value(SecretId=secret_name)
    return response["SecretString"]


def handler(event, context):
    event = event or {}
    action = event.get("action", "upgrade")
    revision = event.get("revision", "head")

    if action == "load_challenge":
        secret_name = os.environ.get("CHALLENGE_SECRET_NAME", "sbg-ug/challenge-content")
        raw_secret = _read_secret_string(secret_name)
        engine = create_engine(os.environ["DATABASE_URL"], pool_pre_ping=True)
        Session = sessionmaker(autocommit=False, autoflush=False, bind=engine)
        try:
            with Session() as db:
                result = load_challenge_content(
                    db,
                    raw_secret,
                    dry_run=bool(event.get("dry_run", False)),
                )
        except json.JSONDecodeError:
            raise ValueError("El secreto del reto no contiene JSON válido.") from None
        except ValidationError as exc:
            safe_errors = [
                {"loc": [str(part) for part in err["loc"]], "msg": err["msg"]}
                for err in exc.errors()
            ]
            raise ValueError(
                f"Contenido del reto inválido: {json.dumps(safe_errors, ensure_ascii=False)}"
            ) from None
        finally:
            engine.dispose()
        return {
            "status": "ok",
            "action": action,
            "dry_run": result["dry_run"],
            "sha256": result["sha256"],
            "lengths": result["lengths"],
        }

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
