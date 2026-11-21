"""Entrada de AWS Lambda para la API FastAPI (ADR-009).

- Mangum adapta eventos de API Gateway HTTP API (payload v2) a ASGI.
- lifespan="off": en produccion el esquema lo gestiona Alembic
  (funcion de migraciones), no Base.metadata.create_all del lifespan.
- Rechaza peticiones que no traen la cabecera secreta que agrega CloudFront,
  para que WAF/rate-limit no se puedan saltar llamando directo a execute-api.
"""
import hmac
import json
import logging
import os

logging.getLogger().setLevel(os.getenv("LOG_LEVEL", "INFO"))

from app import lambda_bootstrap  # noqa: F401, E402  (debe ir antes de importar la app)
from mangum import Mangum

from app.main import app

_asgi_handler = Mangum(app, lifespan="off")
_ORIGIN_VERIFY = os.environ.get("ORIGIN_VERIFY_TOKEN", "")


def handler(event, context):
    if _ORIGIN_VERIFY:
        headers = {k.lower(): v for k, v in (event.get("headers") or {}).items()}
        received = headers.get("x-origin-verify", "")
        if not hmac.compare_digest(received, _ORIGIN_VERIFY):
            return {
                "statusCode": 403,
                "headers": {"content-type": "application/json"},
                "body": json.dumps({"detail": "Forbidden"}),
            }
    return _asgi_handler(event, context)
