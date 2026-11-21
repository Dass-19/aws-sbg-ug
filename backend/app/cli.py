"""Administrative CLI for local challenge content loading and dev date overrides."""
import argparse
from datetime import datetime
import json
from pathlib import Path
import sys
from typing import Callable, Optional, Sequence

from pydantic import ValidationError
from sqlalchemy.orm import Session

from app.core import config
from app.core.database import SessionLocal
from app.services.challenge_content import load_challenge_content, set_event_dates


def _build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="python -m app.cli",
        description="CLI operativa para el portal del Hackathon AWS SBG UG.",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    load_cmd = sub.add_parser(
        "load-challenge",
        help="Carga o valida el contenido del reto desde un archivo JSON local.",
    )
    load_cmd.add_argument("--file", required=True, help="Ruta al archivo JSON del reto.")
    load_cmd.add_argument(
        "--dry-run",
        action="store_true",
        help="Valida y calcula hash/longitudes sin escribir en base de datos.",
    )

    dates_cmd = sub.add_parser(
        "set-event-dates",
        help="Ajusta fechas del reto solo cuando ENVIRONMENT=development.",
    )
    dates_cmd.add_argument("--release", required=True, help="Fecha ISO-8601 de apertura.")
    dates_cmd.add_argument("--deadline", required=True, help="Fecha ISO-8601 de cierre.")

    return parser


def _parse_iso(raw: str) -> datetime:
    return datetime.fromisoformat(raw.strip().replace("Z", "+00:00"))


def main(
    argv: Optional[Sequence[str]] = None,
    session_factory: Optional[Callable[[], Session]] = None,
) -> int:
    parser = _build_parser()
    try:
        args = parser.parse_args(list(argv) if argv is not None else None)
    except SystemExit as exc:
        return int(exc.code) if isinstance(exc.code, int) else 2

    make_session = session_factory or SessionLocal

    if args.command == "load-challenge":
        try:
            raw_text = Path(args.file).read_text(encoding="utf-8")
        except OSError as exc:
            print(f"Error al leer archivo ({type(exc).__name__})", file=sys.stderr)
            return 1

        db = make_session()
        try:
            result = load_challenge_content(db, raw_text, dry_run=bool(args.dry_run))
            print(json.dumps(result, ensure_ascii=False))
            return 0
        except json.JSONDecodeError:
            print("Error: el archivo no contiene JSON válido.", file=sys.stderr)
            return 1
        except ValidationError as exc:
            safe_errors = [
                {"loc": [str(part) for part in err["loc"]], "msg": err["msg"]}
                for err in exc.errors()
            ]
            print(json.dumps({"error": "validation_error", "details": safe_errors}, ensure_ascii=False), file=sys.stderr)
            return 1
        except (ValueError, LookupError) as exc:
            print(f"Error: {exc}", file=sys.stderr)
            return 1
        finally:
            db.close()

    if args.command == "set-event-dates":
        if config.settings.ENVIRONMENT != "development":
            print(
                "Error: set-event-dates solo está permitido con ENVIRONMENT=development.",
                file=sys.stderr,
            )
            return 1

        try:
            release_at = _parse_iso(args.release)
            deadline_at = _parse_iso(args.deadline)
        except ValueError:
            print("Error: formato ISO-8601 inválido en --release o --deadline.", file=sys.stderr)
            return 1

        db = make_session()
        try:
            result = set_event_dates(db, release_at, deadline_at)
            print(json.dumps(result, ensure_ascii=False))
            return 0
        except (ValueError, LookupError) as exc:
            print(f"Error: {exc}", file=sys.stderr)
            return 1
        finally:
            db.close()

    return 2


if __name__ == "__main__":
    sys.exit(main())
