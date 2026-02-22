# pylint: disable=all

from datetime import datetime, timedelta, timezone
import secrets
from fastapi import APIRouter, Depends, HTTPException, Path, status
from sqlalchemy.orm import Session

from auth.security import (
    get_current_user,
    hash_password,
    verify_user_password,
)
from config.settings import FRONTEND_HOST
from utils.email import send_email
from models.users import UserCreate
from config.database import get_db
from services.user_services import (
    create_user,
    get_user_by_email,
    get_user_by_reset_token,
    update_user_password,
    update_user_reset_token,
    verify_user_email_by_token,
)
from services.auth_services import (
    authenticate_user,
    create_token_pair,
    refresh_access_token,
)
from models.auth import (
    ChangePasswordRequest,
    LoginRequest,
    RefreshTokenRequest,
    RegisterRequest,
    RequestResetPassword,
    ResetPasswordRequest,
    TokenResponse,
)
from config.database import Base

Users = Base.classes.users

router = APIRouter()


@router.post("/login", response_model=TokenResponse)
async def login(request: LoginRequest, db: Session = Depends(get_db)):
    user = authenticate_user(db, request.email, request.password)
    tokens = create_token_pair(user)
    return tokens


@router.post("/register", response_model=TokenResponse)
async def register(request: RegisterRequest, db: Session = Depends(get_db)):
    existing_user = get_user_by_email(db, request.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered"
        )
    user_create = UserCreate(
        email=request.email,
        password=request.password,
        first_name=request.first_name,
        last_name=request.last_name,
        phone=request.phone,
    )

    user = create_user(db, user_create)
    tokens = create_token_pair(user)
    return tokens


@router.post("/refresh", response_model=TokenResponse)
async def refresh_token(request: RefreshTokenRequest):
    new_access_token = refresh_access_token(request.refresh_token)
    return {
        "access_token": new_access_token,
        "refresh_token": request.refresh_token,
        "token_type": "bearer",
    }


@router.post("/password/change")
async def change_password(
    request: ChangePasswordRequest,
    current_user: Users = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    valid = verify_user_password(current_user, request.old_password)
    if not valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Incorrect old password"
        )

    hashed_new_password = hash_password(request.new_password)
    update_user_password(db, current_user.user_id, hashed_new_password)
    return {"message": "Password updated successfully"}


@router.post("/password/reset")
async def request_password_reset(
    request: RequestResetPassword, db: Session = Depends(get_db)
):
    user = get_user_by_email(db, request.email)
    if user:
        token = secrets.token_urlsafe(32)
        expiry = datetime.now(timezone.utc) + timedelta(hours=1)
        update_user_reset_token(db, user.email, token, expiry)

        reset_link = f"{FRONTEND_HOST}/reset-password?token={token}"

        html_content = f"""<!DOCTYPE html>
<html>
<head>
    <style>
        body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333333; }}
        .email-container {{ border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden; max-width: 600px; margin: 0 auto; }}
        .email-header {{ background-color: #4e73df; color: white; padding: 20px; text-align: center; }}
        .email-body {{ padding: 25px; background-color: #ffffff; }}
        .email-footer {{ background-color: #f7f7f7; padding: 15px; text-align: center; font-size: 12px; color: #777777; }}
        .button {{ display: inline-block; background-color: #4e73df; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; margin: 20px 0; }}
        .small-text {{ font-size: 12px; color: #777777; }}
        .link-backup {{ word-break: break-all; font-size: 12px; color: #555555; margin-top: 10px; }}
    </style>
</head>
<body>
    <div class="email-container">
        <div class="email-header">
            <h2>Password Reset</h2>
        </div>
        <div class="email-body">
            <p>Hello {user.first_name},</p>
            <p>We received a request to reset your password. Click the button below to create a new password:</p>
            
            <div style="text-align: center;">
                <a href="{reset_link}" class="button">Reset Password</a>
            </div>
            
            <p class="small-text">If you didn't request this password reset, you can safely ignore this email.</p>
            
            <p class="link-backup">If the button doesn't work, copy and paste this link into your browser:<br>
            {reset_link}</p>
        </div>
        <div class="email-footer">
            <p>&copy; 2025 Stride. All rights reserved.</p>
        </div>
    </div>
</body>
</html>"""
        send_email(
            to=user.email,
            subject="Password Reset",
            body=html_content,
        )
    return {"message": "If this email exists, a reset link was sent."}


@router.post("/password/reset/{token}")
async def reset_password_token(
    request: ResetPasswordRequest,
    token: str = Path(...),
    db: Session = Depends(get_db),
):

    user = get_user_by_reset_token(db, token)
    if not user:
        raise HTTPException(
            status_code=400, detail="Reset token is invalid or has expired"
        )

    hashed = hash_password(request.new_password)
    user.password_hash = hashed
    user.reset_token = None
    user.reset_token_expiry = None
    db.commit()

    return {"message": "Password has been reset successfully"}


@router.get("/email/verify/{token}")
async def verify_email(token: str = Path(...), db: Session = Depends(get_db)):
    success = verify_user_email_by_token(db, token)
    if not success:
        raise HTTPException(
            status_code=400, detail="Invalid or expired verification token"
        )

    return {"message": "Email verified successfully! You can now log in."}
