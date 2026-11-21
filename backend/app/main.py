"""FastAPI Main Application."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="API REST para el Hackathon 2027 de AWS Student Builder Group - Universidad de Guayaquil.",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/api/v1/openapi.json",
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from app.api.v1.router import api_v1_router
app.include_router(api_v1_router)


@app.get("/health", tags=["System"])
def healthcheck():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "environment": settings.ENVIRONMENT,
        "version": settings.VERSION,
    }


@app.get("/", tags=["System"])
def root():
    """Root info endpoint."""
    return {
        "message": "AWS SBG UG Hackathon API",
        "docs": "/docs",
        "version": settings.VERSION,
    }
