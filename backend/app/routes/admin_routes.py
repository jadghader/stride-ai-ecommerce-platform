# pylint: disable=all
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from models.users import AdminUserCreate, UserCreate, UserUpdate
from config.database import get_db
from services.user_services import (
    create_user,
    get_all_admin_users,
    get_all_customers_users,
    get_user_by_email,
    get_user_by_id,
    search_user_or_customer,
    update_user,
    delete_user,
    get_all_users,
)
from auth.security import get_current_user
from config.database import Base

Users = Base.classes.users
router = APIRouter()


def require_admin_or_superadmin(user: Users):
    if user.role not in ["admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Admin privileges required")
    return user


def require_superadmin(user: Users):
    if user.role != "super_admin":
        raise HTTPException(status_code=403, detail="Super admin privileges required")
    return user


@router.get("/")
async def get_all_users_api(
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    # Check if the current user is super_admin
    if current_user.role != "super_admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only super admin can access all users",
        )
    users = get_all_users(db)
    return users


@router.get("/admin")
async def get_all_admin_users_api(
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    if current_user.role != "super_admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only super admin can access all users",
        )
    users = get_all_admin_users(db)
    return users


@router.post("/create")
async def create_admin(
    user_create: AdminUserCreate,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    require_superadmin(current_user)
    if user_create.role != "admin":
        raise HTTPException(status_code=400, detail="Only admin role allowed here")
    existing_user = get_user_by_email(db, user_create.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered"
        )
    return create_user(db, user_create)


@router.post("/edit/{user_id}")
async def update_admin(
    user_id: int,
    user_update: UserUpdate,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    require_superadmin(current_user)
    target = get_user_by_id(db, user_id)
    if not target or target.role != "admin":
        raise HTTPException(status_code=404, detail="Admin user not found")
    if user_update.role == "super_admin":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A admin cannot be assigned to super_admin role.",
        )
    return update_user(db, user_id, user_update)


@router.post("/delete/{user_id}")
async def delete_admin(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    require_superadmin(current_user)
    target = get_user_by_id(db, user_id)
    if not target or target.role != "admin":
        raise HTTPException(status_code=404, detail="Admin user not found")
    delete_user(db, user_id)
    return {"message": f"Admin user {user_id} deleted successfully"}


@router.post("/create/customer")
async def create_customer_user(
    user_create: UserCreate,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    require_admin_or_superadmin(current_user)
    if user_create.role != "customer":
        raise HTTPException(status_code=400, detail="Only customer role allowed here")
    existing_user = get_user_by_email(db, user_create.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered"
        )
    return create_user(db, user_create)


@router.post("/customer/edit/{user_id}")
async def update_customer_user(
    user_id: int,
    user_update: UserUpdate,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    require_admin_or_superadmin(current_user)
    target = get_user_by_id(db, user_id)
    if not target or target.role != "customer":
        raise HTTPException(status_code=404, detail="Customer user not found")

    if user_update.role in ["admin", "super_admin"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A customer cannot be assigned admin or super_admin role.",
        )
    return update_user(db, user_id, user_update)


@router.post("/customer/delete/{user_id}")
async def delete_customer_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    require_admin_or_superadmin(current_user)
    target = get_user_by_id(db, user_id)
    if not target or target.role != "customer":
        raise HTTPException(status_code=404, detail="Customer user not found")
    delete_user(db, user_id)
    return {"message": f"Customer user {user_id} deleted successfully"}


@router.get("/customers")
async def get_all_customers(
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    if current_user.role not in ["admin", "super_admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admin or super admin can access customers",
        )

    customers = get_all_customers_users(db)
    return customers


# Endpoint for both Super Admin and Admin
@router.get("/search")
async def search_users(
    user_id: Optional[int] = None,
    email: Optional[str] = None,
    phone: Optional[str] = None,
    is_verified: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    if current_user.role == "super_admin":
        users = search_user_or_customer(db, user_id, email, phone, is_verified)
    elif current_user.role == "admin":
        users = search_user_or_customer(
            db, user_id, email, phone, is_verified, role="customer"
        )
    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Permission denied"
        )

    if not users:
        raise HTTPException(
            status_code=404, detail="No users found with the provided criteria"
        )

    return users
