"""Team management endpoints."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.models.team import Team, TeamMember
from app.schemas.team import TeamCreate, TeamJoin, TeamDetail

router = APIRouter(prefix="/teams", tags=["Teams"])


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
    # Check if user is already in a team
    existing_membership = db.query(TeamMember).filter(TeamMember.user_id == current_user.id).first()
    if existing_membership:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Ya perteneces al equipo '{existing_membership.team.name}'. Debes salir antes de crear uno nuevo.",
        )

    # Check unique team name
    if db.query(Team).filter(Team.name == team_data.name.strip()).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ese nombre de equipo ya está en uso. Por favor elige otro.",
        )

    new_team = Team(
        name=team_data.name.strip(),
        leader_id=current_user.id,
    )
    db.add(new_team)
    db.flush()

    member = TeamMember(
        team_id=new_team.id,
        user_id=current_user.id,
    )
    db.add(member)
    db.commit()
    db.refresh(new_team)
    return new_team


@router.post("/join", response_model=TeamDetail)
def join_team(
    join_data: TeamJoin,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Join an existing team using its 6-character invite code (Max 5 members)."""
    # Check if user is already in a team
    existing_membership = db.query(TeamMember).filter(TeamMember.user_id == current_user.id).first()
    if existing_membership:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Ya perteneces al equipo '{existing_membership.team.name}'. Debes salir antes de unirte a otro.",
        )

    code = join_data.invite_code.strip().upper()
    team = db.query(Team).filter(Team.invite_code == code).first()
    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Código de equipo no encontrado o inválido.",
        )

    # Check max 5 members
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
    db.commit()
    db.refresh(team)
    return team
