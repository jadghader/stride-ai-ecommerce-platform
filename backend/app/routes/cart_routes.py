# pylint:disable=all
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from auth.security import get_current_user
from models.cart import AddItemSchema, UpdateItemSchema
from config.database import get_db, Base
from services.cart_services import (
    clear_cart_items_service,
    get_cart_items_service,
    add_item_to_cart_service,
    update_item_quantity_service,
    remove_item_from_cart_service,
)

Users = Base.classes.users
router = APIRouter()


@router.get("/")
def get_cart(
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    return get_cart_items_service(db, current_user.user_id)


@router.post("/add")
def add_item(
    item: AddItemSchema,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    return add_item_to_cart_service(
        db, current_user.user_id, item.product_id, item.variant_id, item.quantity
    )


@router.post("/update/{item_id}")
def update_quantity(
    item_id: int,
    item: UpdateItemSchema,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    return update_item_quantity_service(
        db, current_user.user_id, item_id, item.quantity
    )


@router.post("/remove/{item_id}")
def remove_item(
    item_id: int,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    removed = remove_item_from_cart_service(db, current_user.user_id, item_id)
    if not removed:
        raise HTTPException(status_code=404, detail="Item not found")
    return {"detail": "Item removed successfully"}


@router.post("/clear")
def clear_cart(
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    try:
        clear_cart_items_service(db, current_user.user_id)
        return {"detail": "Cart cleared successfully"}
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Failed to clear the cart: {str(e)}"
        )
