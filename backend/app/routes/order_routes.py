# pylint: disable=all
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from models.order import AddOrderItemSchema, CreateOrderSchema, UpdateOrderStatusSchema
from services.order_services import (
    add_item_to_order_service,
    cancel_order_service,
    create_order_service,
    delete_order_service,
    get_admin_order_by_id_service,
    get_all_orders_service,
    get_order_by_id_service,
    get_orders_by_user_service,
    remove_item_from_order_service,
    track_order_service,
    update_order_status_service,
)
from config.database import get_db

from auth.security import get_current_user
from config.database import Base

Users = Base.classes.users
Order = Base.classes.orders
OrderItem = Base.classes.order_items
Product = Base.classes.products
ProductVariant = Base.classes.product_variants


router = APIRouter()


@router.post("/create")
def create_order(
    order: CreateOrderSchema,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    product_details = order.product_details
    return create_order_service(
        db, current_user.user_id, order.address_id, product_details
    )


@router.get("/user")
def get_user_orders(
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    """
    Endpoint to fetch all orders placed by the current user.
    """
    orders = get_orders_by_user_service(db, current_user.user_id)

    return orders


@router.get("/")
def get_all_orders(
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    """
    Admins can view all orders in the system.
    """
    if current_user.role not in ["admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Not authorized to view all orders")

    orders = get_all_orders_service(db)
    return orders


@router.get("/admin/{order_id}")
def get_order_by_id_for_admin(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    """
    Admin route to get the details of a specific order by order_id.
    Admins can view all orders in the system.
    """
    # Check if the current user is an admin or super_admin
    if current_user.role not in ["admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Not authorized to view this order")

    order, order_items = get_admin_order_by_id_service(db, order_id)

    return {
        "order": order,
        "order_items": order_items,
    }


@router.get("/{order_id}")
def get_order_by_id(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    """
    Endpoint to get order details by order_id.
    """
    order, order_items = get_order_by_id_service(db, order_id, current_user.user_id)

    return {
        "order": order,
        "order_items": order_items,
    }


@router.post("/update/{order_id}")
def update_order_status(
    order_id: int,
    body: UpdateOrderStatusSchema,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    """
    Endpoint to update the status of an order.
    """
    if current_user.role not in ["admin", "super_admin"]:
        raise HTTPException(
            status_code=403, detail="Not authorized to update order status"
        )

    order = update_order_status_service(db, order_id, body.new_status)

    return order


@router.post("/delete/{order_id}")
def delete_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    """
    Endpoint to delete an order.
    """

    if current_user.role not in ["admin", "super_admin"]:
        raise HTTPException(
            status_code=403,
            detail="Only admins allowed to delete orders.",
        )

    result = delete_order_service(db, order_id)

    return result


@router.post("/add/{order_id}")
def add_item_to_order(
    order_id: int,
    body: AddOrderItemSchema,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    """
    Endpoint to add an item to an existing order.
    """
    order = db.query(Order).filter(Order.order_id == order_id).first()

    if order.status != "pending" and current_user.role not in ["admin", "super_admin"]:
        raise HTTPException(status_code=400, detail="Cannot add items to this order.")

    return add_item_to_order_service(
        db,
        order_id,
        body.product_id,
        body.variant_id,
        body.quantity,
    )


@router.post("/remove/{order_item_id}")
def remove_order_item(
    order_item_id: int,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    """
    Allows admin or super_admin to remove an item from any user's order.
    """
    if current_user.role not in ["admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    return remove_item_from_order_service(db, order_item_id)


@router.post("/cancel/{order_id}")
def cancel_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    return cancel_order_service(db, order_id, current_user.user_id)


@router.get("/track/{tracking_number}")
def track_order(
    tracking_number: str,
    db: Session = Depends(get_db),
):
    return track_order_service(db, tracking_number)
