"""Authentication and Firebase token verification."""
import logging
from functools import lru_cache
from typing import Dict, Any, Optional, List
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.core.config import settings
from app.core.database import get_db
from app.models.user import User

logger = logging.getLogger(__name__)
security = HTTPBearer(auto_error=False)
ALLOWED_SIGN_IN_PROVIDERS = frozenset({"google.com", "password", "github.com"})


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
            "email_verified": True,
            "auth_time": 0,
            "_is_dev_token": True,
        }

    # Verificación de ID tokens de Firebase con las claves públicas de Google.
    # No usa firebase_admin.auth: su cliente exige Application Default
    # Credentials de GCP, que no existen en AWS Lambda (todo login daría 401).
    if not settings.FIREBASE_PROJECT_ID:
        logger.error("FIREBASE_PROJECT_ID no configurado; no se pueden verificar tokens")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Autenticación no disponible",
            headers={"WWW-Authenticate": "Bearer"},
        )
    try:
        from google.oauth2 import id_token

        claims = id_token.verify_firebase_token(
            token, _google_request(), audience=settings.FIREBASE_PROJECT_ID
        )
        if not claims or not claims.get("sub"):
            raise ValueError("token sin sujeto")
        claims["uid"] = claims["sub"]
        return claims
    except Exception as exc:
        logger.warning("Validacion de identidad Firebase rechazada: %s", type(exc).__name__)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token de autenticación inválido o expirado",
            headers={"WWW-Authenticate": "Bearer"},
        )


@lru_cache(maxsize=1)
def _google_request():
    """Sesión HTTP reutilizable (y con caché de certificados) entre invocaciones."""
    import requests
    import google.auth.transport.requests

    session = requests.Session()
    try:
        import cachecontrol  # respeta Cache-Control de los certificados de Google

        session = cachecontrol.CacheControl(session)
    except ImportError:
        pass
    return google.auth.transport.requests.Request(session=session)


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

    is_dev_token = payload.get("_is_dev_token") is True
    firebase_meta = payload.get("firebase")
    sign_in_provider = (
        firebase_meta.get("sign_in_provider")
        if isinstance(firebase_meta, dict)
        else None
    )
    if not is_dev_token and sign_in_provider not in ALLOWED_SIGN_IN_PROVIDERS:
        logger.warning("Proveedor de autenticacion rechazado: %s", sign_in_provider)
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Proveedor de autenticación no permitido.",
        )

    email = payload.get("email")
    # Solo un email verificado por Firebase puede vincularse a una cuenta
    # existente; si no, cualquiera podría registrarse con el email de un
    # organizador y heredar su cuenta y su rol.
    email_verified = payload.get("email_verified") is True

    # 1. Look up by firebase_uid
    user = db.query(User).filter(User.firebase_uid == firebase_uid).first()

    # 2. If not found by UID, link an existing user only by a verified email
    if not user and email and email_verified:
        user = db.query(User).filter(User.email == email).first()
        if user:
            if getattr(user, "disabled", False):
                logger.warning("Acceso bloqueado para usuario deshabilitado: user_id=%s", user.id)
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Tu cuenta ha sido deshabilitada por la organización.",
                )
            # Associate existing user with the new Firebase UID and update metadata.
            # A3=a: El rol proviene únicamente de la tabla `users`; ignorar claims Firebase.
            user.firebase_uid = firebase_uid
            if payload.get("name"):
                user.full_name = payload["name"]
            if is_dev_token and payload.get("role"):
                user.role = payload["role"]
            db.commit()
            db.refresh(user)

    # 3. Block unverified email accounts before persisting any row (D8 / G3=c / TRD §7.15)
    if not user and not email_verified:
        if sign_in_provider == "github.com":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Inicia sesión primero con Google o correo verificado y vincula tu cuenta de GitHub desde tu perfil.",
            )
        if email and db.query(User.id).filter(User.email == email).first():
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Ese correo ya está registrado; verifica tu correo para vincular la cuenta",
            )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Verifica tu correo para continuar.",
        )

    # 4. If still not found, create new user safely (A3=a: siempre 'participant' fuera de dev)
    if not user:
        initial_role = payload.get("role", "participant") if is_dev_token else "participant"
        try:
            user = User(
                firebase_uid=firebase_uid,
                email=email or f"{firebase_uid}@hackathon.local",
                full_name=payload.get("name", "Participante"),
                role=initial_role,
            )
            db.add(user)
            db.commit()
            db.refresh(user)
        except IntegrityError as exc:
            db.rollback()
            # If a concurrent query already inserted this email/UID, retrieve it
            match = User.firebase_uid == firebase_uid
            if email and email_verified:
                match = match | (User.email == email)
            user = db.query(User).filter(match).first()
            if not user and email and not email_verified:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Ese correo ya está registrado; verifica tu correo para vincular la cuenta",
                )
            if not user:
                logger.error("Fallo irrecuperable al sincronizar usuario: %s", type(exc).__name__)
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="Error al sincronizar usuario en base de datos",
                )

    if getattr(user, "disabled", False):
        logger.warning("Acceso bloqueado para usuario deshabilitado: user_id=%s", user.id)
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Tu cuenta ha sido deshabilitada por la organización.",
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
