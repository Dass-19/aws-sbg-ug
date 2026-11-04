"""Authentication and Firebase token verification."""
from typing import Dict, Any, Optional, List
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.core.config import settings
from app.core.database import get_db
from app.models.user import User

security = HTTPBearer(auto_error=False)


def verify_firebase_token(token: str) -> Dict[str, Any]:
    """Verify Firebase ID token or handle local development mock tokens."""
    # Development bypass mock token support
    if settings.ENVIRONMENT == "development" and token.startswith("dev:"):
        parts = token.split(":")
        # format: dev:<uid>:<email>:<name>:<role>
        uid = parts[1] if len(parts) > 1 else "dev_user_123"
        email = parts[2] if len(parts) > 2 else "dev@ug.edu.ec"
        name = parts[3] if len(parts) > 3 else "Dev User"
        role = parts[4] if len(parts) > 4 else "participant"
        return {
            "uid": uid,
            "email": email,
            "name": name,
            "role": role,
            "auth_time": 0,
        }

    # Production Firebase Admin SDK verification
    try:
        import firebase_admin
        from firebase_admin import auth

        if not firebase_admin._apps:
            # Initialize with default credentials or project ID
            if settings.FIREBASE_PROJECT_ID:
                firebase_admin.initialize_app(options={"projectId": settings.FIREBASE_PROJECT_ID})
            else:
                firebase_admin.initialize_app()

        decoded_token = auth.verify_id_token(token)
        return decoded_token
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Token de autenticación inválido o expirado: {str(exc)}",
            headers={"WWW-Authenticate": "Bearer"},
        )


def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
    db: Session = Depends(get_db),
) -> User:
    """Extract and authenticate user from Bearer Token, fetching or creating User in DB."""
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Se requiere encabezado Authorization: Bearer <token>",
            headers={"WWW-Authenticate": "Bearer"},
        )

    payload = verify_firebase_token(credentials.credentials)
    firebase_uid = payload.get("uid")
    if not firebase_uid:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token inválido: falta UID",
        )

    email = payload.get("email")

    # 1. Look up by firebase_uid
    user = db.query(User).filter(User.firebase_uid == firebase_uid).first()

    # 2. If not found by UID, check if a user with this email already exists
    if not user and email:
        user = db.query(User).filter(User.email == email).first()
        if user:
            # Associate existing user with the new Firebase UID and update metadata
            user.firebase_uid = firebase_uid
            if payload.get("name"):
                user.full_name = payload["name"]
            if payload.get("role"):
                user.role = payload["role"]
            db.commit()
            db.refresh(user)

    # 3. If still not found, create new user safely
    if not user:
        try:
            user = User(
                firebase_uid=firebase_uid,
                email=email or f"{firebase_uid}@hackathon.local",
                full_name=payload.get("name", "Participante"),
                role=payload.get("role", "participant"),
            )
            db.add(user)
            db.commit()
            db.refresh(user)
        except IntegrityError:
            db.rollback()
            # If a concurrent query already inserted this email/UID, retrieve it
            user = db.query(User).filter(
                (User.firebase_uid == firebase_uid) | (User.email == email)
            ).first()
            if not user:
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="Error al sincronizar usuario en base de datos",
                )

    return user


def get_optional_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
    db: Session = Depends(get_db),
) -> Optional[User]:
    """Extract authenticated user if token is present, or return None for anonymous requests."""
    if not credentials:
        return None
    try:
        return get_current_user(credentials, db)
    except HTTPException:
        return None


def require_role(allowed_roles: List[str]):
    """Factory dependency to enforce RBAC."""
    def role_checker(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Acceso denegado: se requiere uno de los roles {allowed_roles}",
            )
        return current_user
    return role_checker


# Shortcuts for common role guards
require_judge = require_role(["judge", "organizer", "admin"])
require_organizer = require_role(["organizer", "admin"])
require_admin = require_role(["admin"])
