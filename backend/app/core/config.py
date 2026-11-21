"""Application settings using Pydantic Settings."""
from typing import List, Union
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import field_validator
import json


class Settings(BaseSettings):
    PROJECT_NAME: str = "AWS SBG UG Hackathon API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    # Falla cerrado: sin ENVIRONMENT explícito se asume producción y los tokens "dev:" se rechazan.
    ENVIRONMENT: str = "production"
    PORT: int = 8000

    # Proyecto de Firebase cuyos ID tokens se verifican (requerido en producción).
    FIREBASE_PROJECT_ID: str = ""

    # SMTP opcional (cola de correos en producción; secretos provistos vía Secrets Manager / .env local)
    SMTP_HOST: str = ""
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_FROM: str = ""
    SMTP_USE_TLS: bool = True
    
    # Database URL: defaults to postgresql, fallback to sqlite if needed
    DATABASE_URL: str = "postgresql://sbg_user:sbg_password@localhost:5432/sbg_hackathon"
    
    # CORS Origins
    CORS_ORIGINS: Union[List[str], str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
    ]

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v: Union[str, List[str]]) -> List[str]:
        if isinstance(v, str) and not v.startswith("["):
            return [i.strip() for i in v.split(",")]
        elif isinstance(v, str) and v.startswith("["):
            return json.loads(v)
        return v

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )


settings = Settings()
