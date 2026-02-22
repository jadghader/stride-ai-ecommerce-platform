# pylint: disable=all
import re
from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional


class UserCreate(BaseModel):
    email: EmailStr
    password: str
    first_name: str
    last_name: str
    phone: Optional[str] = None
    role: str = "customer"

    class Config:
        orm_mode = True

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


class UserUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone: Optional[str] = None
    role: Optional[str] = None

    class Config:
        orm_mode = True

    @field_validator("phone")
    def validate_phone_number(cls, v):
        if v and not re.match(
            r"^\+?[1-9]\d{1,14}$", v
        ):  # Simple regex for international phone number format
            raise ValueError(
                "Invalid phone number format. Please provide a valid international number."
            )
        return v


class AdminUserCreate(BaseModel):
    email: EmailStr
    password: str
    first_name: str
    last_name: str
    phone: Optional[str] = None
    role: str = "admin"

    class Config:
        orm_mode = True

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
