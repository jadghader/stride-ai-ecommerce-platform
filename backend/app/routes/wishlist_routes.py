# pylint:disable=all
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from auth.security import get_current_user
from config.database import get_db, Base
from services.wishlist_services import (
    get_wishlist_items,
    add_item_to_wishlist,
    remove_wishlist_item,
)
from models.wishlist import WishlistItemCreate

Users = Base.classes.users
router = APIRouter()


@router.get("/")
def fetch_wishlist(
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    return get_wishlist_items(db, current_user.user_id)


@router.post("/add")
def add_wishlist_item(
    item: WishlistItemCreate,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    return add_item_to_wishlist(db, current_user.user_id, item)


@router.post("/remove/{item_id}")
def delete_wishlist_item(
    item_id: int,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    removed = remove_wishlist_item(db, current_user.user_id, item_id)
    if not removed:
        raise HTTPException(status_code=404, detail="Item not found in wishlist")
    return {"detail": "Item removed successfully"}
