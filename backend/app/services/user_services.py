# pylint: disable=all
from datetime import datetime, timedelta, timezone
import secrets
from typing import Optional
from sqlalchemy.orm import Session

from auth.security import hash_password
from config.settings import FRONTEND_HOST
from utils.email import send_email
from config.database import Base

from models.users import UserCreate, UserUpdate

Users = Base.classes.users


def get_user_by_email(db: Session, email: str):
    user = db.query(Users).filter(Users.email == email).first()
    if not user:
        return None
    return user


def get_user_by_id(db: Session, user_id: int):
    user = db.query(Users).filter(Users.user_id == user_id).first()
    if not user:
        return None
    return user


def create_user(db: Session, user: UserCreate):
    hashed_password = hash_password(user.password)
    verification_token = secrets.token_urlsafe(32)
    expiry = datetime.now(timezone.utc) + timedelta(days=3)
    db_user = Users(
        email=user.email,
        password_hash=hashed_password,
        first_name=user.first_name,
        last_name=user.last_name,
        phone=user.phone,
        role=user.role,
        created_at=datetime.now(timezone.utc),
        verification_token=verification_token,
        verification_token_expiry=expiry,
        is_verified=False,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    # Send verification email
    verification_link = f"{FRONTEND_HOST}/verify-email?token={verification_token}"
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
            <h2>Email Verification</h2>
        </div>
        <div class="email-body">
            <p>Hi {user.first_name},</p>
            <p>Thank you for registering with Stride. To complete your registration, please verify your email address by clicking the button below:</p>
            
            <div style="text-align: center;">
                <a href="{verification_link}" class="button">Verify Email Address</a>
            </div>
            
            <p class="small-text">This verification link will expire in 3 days.</p>
            
            <p class="link-backup">If the button doesn't work, copy and paste this link into your browser:<br>
            {verification_link}</p>
        </div>
        <div class="email-footer">
            <p>&copy; 2025 Stride. All rights reserved.</p>
        </div>
    </div>
</body>
</html>"""

    send_email(
        to=user.email,
        subject="Verify Your Email",
        body=html_content,
    )
    return db_user


def update_user(db: Session, user_id: int, user_update: UserUpdate):
    db_user = db.query(Users).filter(Users.user_id == user_id).first()
    if db_user:

        if user_update.first_name:
            db_user.first_name = user_update.first_name
        if user_update.last_name:
            db_user.last_name = user_update.last_name
        if user_update.phone:
            db_user.phone = user_update.phone
        if user_update.role and db_user.role != "super_admin":
            db_user.role = user_update.role
        db.commit()
        db.refresh(db_user)
        return db_user
    return None


def delete_user(db: Session, user_id: int):
    db_user = db.query(Users).filter(Users.user_id == user_id).first()
    if db_user:
        db.delete(db_user)
        db.commit()
        return db_user
    return None


def get_all_users(db: Session):
    return db.query(Users).all()


def get_all_admin_users(
    db: Session,
):
    return db.query(Users).filter(Users.role == "admin").all()


def get_all_customers_users(
    db: Session,
):
    return db.query(Users).filter(Users.role == "customer").all()


def get_users_by_role(db: Session, role: str):
    return db.query(Users).filter(Users.role == role).all()


def update_last_login(db: Session, user_id: int):
    db_user = db.query(Users).filter(Users.user_id == user_id).first()
    if db_user:
        db_user.last_login = datetime.now(timezone.utc)
        db.commit()
        db.refresh(db_user)
        return db_user
    return None


def update_user_password(db: Session, user_id: int, new_password_hash: str):
    user = db.query(Users).filter(Users.user_id == user_id).first()
    if user:
        user.password_hash = new_password_hash
        db.commit()
        db.refresh(user)
        return user
    else:
        return None


def update_user_reset_token(
    db: Session, email: str, token: str | None, expiry: datetime | None
):
    user = db.query(Users).filter(Users.email == email).first()
    if user:
        user.reset_token = token
        user.reset_token_expiry = expiry
        db.commit()
        db.refresh(user)


def get_user_by_reset_token(db: Session, token: str):
    return (
        db.query(Users)
        .filter(
            Users.reset_token == token,
            Users.reset_token_expiry > datetime.now(timezone.utc),
        )
        .first()
    )


def verify_user_email_by_token(db: Session, token: str) -> bool:
    user = (
        db.query(Users)
        .filter(
            Users.verification_token == token,
            Users.verification_token_expiry > datetime.utcnow(),
        )
        .first()
    )

    if not user:
        return False

    user.is_verified = True
    user.verification_token = None
    user.verification_token_expiry = None

    db.commit()
    return True


def search_user_or_customer(
    db: Session,
    user_id: Optional[int] = None,
    email: Optional[str] = None,
    phone: Optional[str] = None,
    is_verified: Optional[bool] = None,
    role: Optional[str] = None,  # Can be 'customer' for admin, or None for super admin
):
    query = db.query(Users)

    if user_id:
        query = query.filter(Users.user_id == user_id)

    if email:
        query = query.filter(Users.email == email)

    if phone:
        query = query.filter(Users.phone == phone)

    if is_verified is not None:
        query = query.filter(Users.is_verified == is_verified)

    if role:
        query = query.filter(Users.role == role)

    return query.all()
