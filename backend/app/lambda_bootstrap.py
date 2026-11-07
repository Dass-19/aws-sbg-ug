"""Arranque en frio para AWS Lambda (ADR-009).

Construye DATABASE_URL a partir del secreto de Aurora en Secrets Manager
ANTES de que se importe app.core.config, para no tocar el codigo de la app.
En local no hace nada si DATABASE_URL ya existe.
"""
import json
import os
from urllib.parse import quote_plus


def _load_database_url() -> None:
    if os.environ.get("DATABASE_URL"):
        return
    secret_arn = os.environ.get("DB_SECRET_ARN")
    if not secret_arn:
        raise RuntimeError("Falta DB_SECRET_ARN o DATABASE_URL en el entorno de Lambda")

    import boto3  # incluido en la imagen base de Lambda

    raw = boto3.client("secretsmanager").get_secret_value(SecretId=secret_arn)["SecretString"]
    secret = json.loads(raw)
    user = quote_plus(secret["username"])
    password = quote_plus(secret["password"])
    host = secret["host"]
    port = secret.get("port", 5432)
    dbname = secret.get("dbname") or os.environ.get("DB_NAME", "sbg_hackathon")
    # connect_timeout cubre la reanudacion de Aurora Serverless v2 desde 0 ACU (~15 s).
    os.environ["DATABASE_URL"] = (
        f"postgresql+psycopg2://{user}:{password}@{host}:{port}/{dbname}"
        "?sslmode=require&connect_timeout=20"
    )


_load_database_url()
