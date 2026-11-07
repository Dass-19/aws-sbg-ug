"""API v1 master router."""
from fastapi import APIRouter
from app.api.v1.auth import router as auth_router
from app.api.v1.teams import router as teams_router
from app.api.v1.challenge import router as challenge_router
from app.api.v1.submissions import router as submissions_router
from app.api.v1.checkin import router as checkin_router
from app.api.v1.evaluations import router as evaluations_router

api_v1_router = APIRouter(prefix="/api/v1")

api_v1_router.include_router(auth_router)
api_v1_router.include_router(teams_router)
api_v1_router.include_router(challenge_router)
api_v1_router.include_router(submissions_router)
api_v1_router.include_router(checkin_router)
api_v1_router.include_router(evaluations_router)
