# pylint: disable=all
from datetime import datetime, timezone
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from jose import JWTError
from auth.security import (
    create_access_token,
    create_refresh_token,
    decode_refresh_token,
    verify_password,
)
from services.user_services import get_user_by_email
from config.database import Base

Users = Base.classes.users


def authenticate_user(db: Session, email: str, password: str):
    user: Users = get_user_by_email(db, email)
    if user is None or not verify_password(password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    user.last_login = datetime.now(timezone.utc)
    db.commit()
    db.refresh(user)

    return user


def create_token_pair(user: Users):
    """Create both access and refresh tokens."""
    data = {
        "sub": str(user.user_id),
        "email": str(user.email),
        "role": str(user.role),
        "is_verified": user.is_verified,
    }
    if user.phone:
        data["phone"] = user.phone
    access_token = create_access_token(data)
    refresh_token = create_refresh_token(data)

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
    }


def refresh_access_token(refresh_token: str):
    """Refresh the access token using the provided refresh token."""
    try:
        payload = decode_refresh_token(refresh_token)

        user_id = int(payload.get("sub"))
        email = payload.get("email")
        role = payload.get("role")
        is_verified = payload.get("is_verified")
        phone = payload.get("phone", None)
        data = {
            "sub": str(user_id),
            "email": str(email),
            "role": str(role),
            "is_verified": is_verified,
        }
        if phone:
            data["phone"] = phone

        new_access_token = create_access_token(data)

        return new_access_token
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token",
        )
