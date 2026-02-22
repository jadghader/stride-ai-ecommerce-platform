# pylint: disable=all
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from models.users import UserUpdate
from config.database import get_db
from services.user_services import (
    get_user_by_id,
    update_user,
    delete_user,
    get_all_users,
)
from auth.security import get_current_user
from config.database import Base

Users = Base.classes.users
router = APIRouter()


@router.get("/get")
async def get_current_user_info(
    db: Session = Depends(get_db), current_user: Users = Depends(get_current_user)
):
    user = get_user_by_id(db, current_user.user_id)
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@router.post("/edit")
async def update_me(
    user_update: UserUpdate,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    if user_update.role and current_user.role != "super_admin":
        raise HTTPException(
            status_code=403,
            detail="Permission denied: Only super admin can update the role",
        )

    updated_user = update_user(db, current_user.user_id, user_update)
    if updated_user:
        return updated_user
    raise HTTPException(status_code=404, detail="User not found")


@router.post("/delete")
async def delete_me(
    db: Session = Depends(get_db), current_user: Users = Depends(get_current_user)
):
    deleted = delete_user(db, current_user.user_id)
    if deleted:
        return {"message": "Your account has been deleted successfully."}
    raise HTTPException(status_code=404, detail="User not found")
