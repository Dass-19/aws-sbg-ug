"""Funcion Lambda de migraciones Alembic y tareas operativas en VPC (ADR-009).

Se invoca desde el workflow de despliegue o por CLI (aws lambda invoke) porque la base
vive en subredes aisladas y no es accesible desde fuera de la VPC.
Evento:
  - {"action": "upgrade" | "current", "revision": "head"}
  - {"action": "load_challenge", "dry_run": false}
  - {"action": "set_role", "email": "...", "role": "participant|judge|organizer|admin"}
  - {"action": "set_disabled", "email": "...", "disabled": true|false}
"""
import json
import os
from pathlib import Path

from app import lambda_bootstrap  # noqa: F401  (define DATABASE_URL)
from alembic import command
from alembic.config import Config
from pydantic import ValidationError
from sqlalchemy import create_engine, func
from sqlalchemy.orm import sessionmaker

from app.cli import VALID_ROLES
from app.models.user import User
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

    if action == "set_role":
        email = str(event.get("email") or "").strip().lower()
        role = str(event.get("role") or "").strip().lower()
        if not email:
            raise ValueError("Falta 'email' para action='set_role'.")
        if role not in VALID_ROLES:
            raise ValueError(f"Rol inválido '{role}'. Permitidos: {', '.join(VALID_ROLES)}.")

        engine = create_engine(os.environ["DATABASE_URL"], pool_pre_ping=True)
        Session = sessionmaker(autocommit=False, autoflush=False, bind=engine)
        try:
            with Session() as db:
                user = db.query(User).filter(func.lower(User.email) == email).first()
                if not user:
                    raise ValueError(f"Usuario '{email}' no encontrado en la base de datos.")
                old_role = user.role
                user.role = role
                db.commit()
                return {
                    "status": "ok",
                    "action": action,
                    "user_id": str(user.id),
                    "email": user.email,
                    "old_role": old_role,
                    "role": user.role,
                }
        finally:
            engine.dispose()

    if action == "set_disabled":
        email = str(event.get("email") or "").strip().lower()
        if not email or "disabled" not in event:
            raise ValueError("Se requieren 'email' y 'disabled' (bool) para action='set_disabled'.")
        disabled = bool(event["disabled"])

        engine = create_engine(os.environ["DATABASE_URL"], pool_pre_ping=True)
        Session = sessionmaker(autocommit=False, autoflush=False, bind=engine)
        try:
            with Session() as db:
                user = db.query(User).filter(func.lower(User.email) == email).first()
                if not user:
                    raise ValueError(f"Usuario '{email}' no encontrado en la base de datos.")
                user.disabled = disabled
                db.commit()
                return {
                    "status": "ok",
                    "action": action,
                    "user_id": str(user.id),
                    "email": user.email,
                    "disabled": user.disabled,
                }
        finally:
            engine.dispose()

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
