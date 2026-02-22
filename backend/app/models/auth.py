# pylint: disable=all
import re
from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    first_name: str
    last_name: str
    phone: Optional[str] = None

    @field_validator("password")
    def validate_password_strength(cls, v):
        # Ensure password has at least one lowercase, one uppercase, one number, and one special character
        if not re.search(r"[A-Z]", v):  # Must have at least one uppercase letter
            raise ValueError("Password must contain at least one uppercase letter.")
        if not re.search(r"[a-z]", v):  # Must have at least one lowercase letter
            raise ValueError("Password must contain at least one lowercase letter.")
        if not re.search(r"[0-9]", v):  # Must have at least one number
            raise ValueError("Password must contain at least one digit.")
        if not re.search(r"[\W_]", v):  # Must have at least one special character
            raise ValueError("Password must contain at least one special character.")
        if len(v) < 8:  # Password must be at least 8 characters long
            raise ValueError("Password must be at least 8 characters long.")
        return v

    @field_validator("phone")
    def validate_phone_number(cls, v):
        if v and not re.match(
            r"^\+?[1-9]\d{1,14}$", v
        ):  # Simple regex for international phone number format
            raise ValueError(
                "Invalid phone number format. Please provide a valid international number."
            )
        return v


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str


class RefreshTokenRequest(BaseModel):
    refresh_token: str


class ChangePasswordRequest(BaseModel):
    old_password: str
    new_password: str

    @field_validator("new_password")
    def validate_password_strength(cls, v):
        # Ensure password has at least one lowercase, one uppercase, one number, and one special character
        if not re.search(r"[A-Z]", v):  # Must have at least one uppercase letter
            raise ValueError("Password must contain at least one uppercase letter.")
        if not re.search(r"[a-z]", v):  # Must have at least one lowercase letter
            raise ValueError("Password must contain at least one lowercase letter.")
        if not re.search(r"[0-9]", v):  # Must have at least one number
            raise ValueError("Password must contain at least one digit.")
        if not re.search(r"[\W_]", v):  # Must have at least one special character
            raise ValueError("Password must contain at least one special character.")
        if len(v) < 8:  # Password must be at least 8 characters long
            raise ValueError("Password must be at least 8 characters long.")
        return v


class RequestResetPassword(BaseModel):
    email: EmailStr


class ValidateTokenRequest(BaseModel):
    token: str


class VerifyEmailRequest(BaseModel):
    token: str


class ResetPasswordRequest(BaseModel):
    new_password: str

    @field_validator("new_password")
    def validate_password_strength(cls, v):
        # Ensure password has at least one lowercase, one uppercase, one number, and one special character
        if not re.search(r"[A-Z]", v):  # Must have at least one uppercase letter
            raise ValueError("Password must contain at least one uppercase letter.")
        if not re.search(r"[a-z]", v):  # Must have at least one lowercase letter
            raise ValueError("Password must contain at least one lowercase letter.")
        if not re.search(r"[0-9]", v):  # Must have at least one number
            raise ValueError("Password must contain at least one digit.")
        if not re.search(r"[\W_]", v):  # Must have at least one special character
            raise ValueError("Password must contain at least one special character.")
        if len(v) < 8:  # Password must be at least 8 characters long
            raise ValueError("Password must be at least 8 characters long.")
        return v
