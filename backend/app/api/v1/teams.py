"""Team management endpoints."""
import logging
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.core import event as event_core
from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.models.team import Team, TeamMember, generate_invite_code
from app.schemas.team import RegistrationStatusResponse, TeamCreate, TeamJoin, TeamDetail

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/teams", tags=["Teams"])

MAX_INVITE_CODE_RETRIES = 3


def _enforce_registration_rules(current_user: User) -> None:
    """Ensure team registration is within the open window (or staff bypass) and profile is complete."""
    reg = event_core.get_registration_status()
    if not reg["is_open"] and current_user.role not in event_core.REGISTRATION_BYPASS_ROLES:
        if reg["status"] == "upcoming":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=(
                    "Las inscripciones de equipos aún no están abiertas. "
                    "Abren el 18 de diciembre de 2026 a las 10:00 (GMT-5)."
                ),
            )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=(
                "El período de inscripciones cerró el 17 de enero de 2027 a las 10:00 (GMT-5)."
            ),
        )

    if not current_user.profile_completed:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Debes completar tu perfil de participante (tipo, universidad o rol laboral, "
                "teléfono y red social) antes de crear o unirte a un equipo."
            ),
        )


@router.get("/registration-status", response_model=RegistrationStatusResponse)
def get_registration_status():
    """Return public team registration window status and timestamps."""
    return event_core.get_registration_status()


@router.get("/my", response_model=TeamDetail)
def get_my_team(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get the current authenticated user's team."""
    membership = db.query(TeamMember).filter(TeamMember.user_id == current_user.id).first()
    if not membership:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No perteneces a ningún equipo aún.",
        )
    return membership.team


@router.post("", response_model=TeamDetail, status_code=status.HTTP_201_CREATED)
def create_team(
    team_data: TeamCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Create a new team. Creator becomes leader and first member."""
    _enforce_registration_rules(current_user)

    clean_name = team_data.name.strip()
    if not clean_name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El nombre del equipo no puede estar vacío.",
        )

    existing_membership = db.query(TeamMember).filter(TeamMember.user_id == current_user.id).first()
    if existing_membership:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Ya perteneces al equipo '{existing_membership.team.name}'. Debes salir antes de crear uno nuevo.",
        )

    if db.query(Team).filter(Team.name == clean_name).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ese nombre de equipo ya está en uso. Por favor elige otro.",
        )

    for attempt in range(MAX_INVITE_CODE_RETRIES):
        new_team = Team(
            name=clean_name,
            invite_code=generate_invite_code(),
            leader_id=current_user.id,
        )
        db.add(new_team)
        try:
            db.flush()
            member = TeamMember(
                team_id=new_team.id,
                user_id=current_user.id,
            )
            db.add(member)
            db.commit()
            db.refresh(new_team)
            return new_team
        except IntegrityError:
            db.rollback()
            if db.query(TeamMember).filter(TeamMember.user_id == current_user.id).first():
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Ya perteneces a un equipo registrado.",
                )
            if db.query(Team).filter(Team.name == clean_name).first():
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Ese nombre de equipo ya está en uso. Por favor elige otro.",
                )
            logger.warning(
                "Colisión de invite_code al crear equipo (intento %d/%d)",
                attempt + 1,
                MAX_INVITE_CODE_RETRIES,
            )

    raise HTTPException(
        status_code=status.HTTP_409_CONFLICT,
        detail="No se pudo generar un código de invitación único. Intenta nuevamente.",
    )


@router.post("/join", response_model=TeamDetail)
def join_team(
    join_data: TeamJoin,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Join an existing team using its 6-character invite code (Max 5 members, row-locked)."""
    _enforce_registration_rules(current_user)

    existing_membership = db.query(TeamMember).filter(TeamMember.user_id == current_user.id).first()
    if existing_membership:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Ya perteneces al equipo '{existing_membership.team.name}'. Debes salir antes de unirte a otro.",
        )

    code = join_data.invite_code.strip().upper()
    team = db.query(Team).filter(Team.invite_code == code).with_for_update().first()
    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Código de equipo no encontrado o inválido.",
        )

    member_count = db.query(TeamMember).filter(TeamMember.team_id == team.id).count()
    if member_count >= 5:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El equipo ya ha alcanzado el límite máximo de 5 participantes.",
        )

    new_member = TeamMember(
        team_id=team.id,
        user_id=current_user.id,
    )
    db.add(new_member)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="No se pudo completar la unión al equipo por conflicto concurrente o membresía existente.",
        )
    db.refresh(team)
    return team
