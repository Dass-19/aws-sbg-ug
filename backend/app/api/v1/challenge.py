"""Challenge management endpoints."""
from typing import Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.auth import get_optional_current_user, require_organizer
from app.models.user import User
from app.models.challenge import Challenge
from app.schemas.challenge import ChallengeDetail

router = APIRouter(prefix="/challenge", tags=["Challenge"])


def seed_default_challenge_if_empty(db: Session):
    """Seed default Hackathon 2027 challenge if table is empty."""
    if db.query(Challenge).count() == 0:
        default_challenge = Challenge(
            title="Predicción Geoespacial & Trayectorias Críticas: Del Punto X al Punto Y",
            slug="hackathon-aws-ug-2027",
            description=(
                "Desarrolla una solución de analítica predictiva y modelado geoespacial: "
                "ante la intercepción o secuestro de una persona en un punto de origen (X), "
                "predecir las posibles rutas de escape, cuadrantes de riesgo y zonas de aparición (Y). "
                "Se valorará el uso de análisis de grafos viales, series temporales, modelos de Machine Learning "
                "o IA generativa, integrados en arquitecturas Cloud o Multi-Cloud (AWS, Azure, GCP o híbrido)."
            ),
            rules=(
                "1. Equipos de 1 a 5 integrantes.\n"
                "2. Despliegue flexible: AWS, Google Cloud Platform (GCP), Microsoft Azure o arquitectura Multi-Cloud / Serverless / Kubernetes.\n"
                "3. Ingesta y procesamiento de coordenadas geográficas, mapas de calor o datasets sintéticos/públicos.\n"
                "4. Repositorio público en GitHub con documentación técnica, scripts de despliegue y demo funcional.\n"
                "5. Presentación / Pitch presencial de 3 minutos ante el jurado calificador."
            ),
            release_at=datetime(2027, 1, 23, 9, 0, 0, tzinfo=timezone.utc),
            deadline_at=datetime(2027, 1, 23, 18, 0, 0, tzinfo=timezone.utc),
            is_active=True,
        )
        db.add(default_challenge)
        db.commit()


@router.get("", response_model=ChallengeDetail)
def get_current_challenge(
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
):
    """Get the active hackathon challenge.
    
    If locked and user is not an organizer/admin (or is anonymous), description is masked with a countdown.
    """
    seed_default_challenge_if_empty(db)
    challenge = db.query(Challenge).filter(Challenge.is_active == True).first()
    if not challenge:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No hay ningún reto activo configurado para este evento.",
        )

    # If locked and not organizer/admin, mask description
    is_admin = current_user and current_user.role in ("organizer", "admin")
    if not challenge.is_unlocked and not is_admin:
        return ChallengeDetail(
            id=challenge.id,
            title=challenge.title,
            slug=challenge.slug,
            description="🔒 El reto técnico está protegido. Se desbloqueará automáticamente al iniciar el Hackathon.",
            rules="Las reglas y rúbricas detalladas estarán disponibles al desbloquearse el reto.",
            release_at=challenge.release_at,
            deadline_at=challenge.deadline_at,
            is_unlocked=False,
        )

    return challenge
