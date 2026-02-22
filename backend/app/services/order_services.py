# pylint: disable=all
from fastapi import HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timezone
from config.database import Base
from sqlalchemy.exc import SQLAlchemyError

Order = Base.classes.orders
OrderItem = Base.classes.order_items
Product = Base.classes.products
ProductVariant = Base.classes.product_variants


# Function to create an order
def create_order_service(
    db: Session,
    user_id: int,
    address_id: int,
    items: list,
    payment_method: str = "credit_card",
):
    total_amount = 0
    order_items = []

    # Create the order
    order = Order(
        user_id=user_id,
        address_id=address_id,
        order_date=datetime.now(timezone.utc),
        total_amount=total_amount,
        payment_method=payment_method,
        status="pending",
        tracking_number=create_tracking_number(),
    )

    db.add(order)
    db.commit()
    db.refresh(order)

    for item in items:
        product = (
            db.query(Product).filter(Product.product_id == item.product_id).first()
        )
        variant = (
            db.query(ProductVariant)
            .filter(ProductVariant.variant_id == item.variant_id)
            .first()
        )

        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        if not variant:
            raise HTTPException(status_code=404, detail="Variant not found")

        if product.stock_quantity < item.quantity:
            raise HTTPException(status_code=400, detail="Not enough product stock")
        if variant.stock_quantity < item.quantity:
            raise HTTPException(status_code=400, detail="Not enough variant stock")

        # Decrease stock
        product.stock_quantity -= item.quantity
        variant.stock_quantity -= item.quantity

        db.commit()

        total_price = (product.price + variant.additional_price) * item.quantity
        total_amount += total_price

        # Create order item
        order_item = OrderItem(
            order_id=order.order_id,
            product_id=product.product_id,
            variant_id=variant.variant_id,
            quantity=item.quantity,
            price=total_price,
        )
        db.add(order_item)
        db.commit()
        db.refresh(order_item)

        order_items.append(order_item)

    # Finalize total amount
    order.total_amount = total_amount
    db.commit()
    db.refresh(order)

    return order, order_items


def create_tracking_number():
    import random
    import string

    return "".join(random.choices(string.ascii_uppercase + string.digits, k=12))


def get_all_orders_service(db: Session):
    """
    Fetches all orders along with their items from the database.
    Typically used by admin or super admin.
    """
    orders = db.query(Order).all()
    all_orders = []

    for order in orders:
        order_items = (
            db.query(OrderItem).filter(OrderItem.order_id == order.order_id).all()
        )
        all_orders.append({"order": order, "items": order_items})

    return all_orders


def get_orders_by_user_service(db: Session, user_id: int):
    orders = db.query(Order).filter(Order.user_id == user_id).all()

    if not orders:
        raise HTTPException(status_code=404, detail="No orders found for this user")

    return orders


def get_order_by_id_service(db: Session, order_id: int, user_id: int):
    order = (
        db.query(Order)
        .filter(Order.order_id == order_id, Order.user_id == user_id)
        .first()
    )
    print(order)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    # Get order items
    order_items = db.query(OrderItem).filter(OrderItem.order_id == order_id).all()

    return order, order_items


def get_admin_order_by_id_service(db: Session, order_id: int):
    order = db.query(Order).filter(Order.order_id == order_id).first()
    print(order)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    # Get order items
    order_items = db.query(OrderItem).filter(OrderItem.order_id == order_id).all()

    return order, order_items


def update_order_status_service(db: Session, order_id: int, new_status: str):
    # Check if the order belongs to the user and exists
    order = db.query(Order).filter(Order.order_id == order_id).first()

    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    valid_statuses = ["pending", "processing", "shipped", "delivered", "cancelled"]
    if new_status not in valid_statuses:
        raise HTTPException(status_code=400, detail="Invalid status")

    order.status = new_status
    db.commit()
    db.refresh(order)

    return order


def delete_order_service(db: Session, order_id: int):
    order = db.query(Order).filter(Order.order_id == order_id).first()

    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order.status not in ["pending", "cancelled"]:
        raise HTTPException(status_code=405, detail="Order cannot be deleted")
    try:
        order_items = db.query(OrderItem).filter(OrderItem.order_id == order_id).all()

        for order_item in order_items:
            product = (
                db.query(Product)
                .filter(Product.product_id == order_item.product_id)
                .first()
            )
            variant = (
                db.query(ProductVariant)
                .filter(ProductVariant.variant_id == order_item.variant_id)
                .first()
            )

            if product:
                product.stock_quantity += order_item.quantity
            if variant:
                variant.stock_quantity += order_item.quantity

        # Delete the order and associated order items
        db.delete(order)
        db.commit()

        return {"detail": "Order deleted successfully"}

    except SQLAlchemyError as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


def add_item_to_order_service(
    db: Session, order_id: int, product_id: int, variant_id: int, quantity: int
):
    # Retrieve the order
    order = db.query(Order).filter(Order.order_id == order_id).first()

    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if order.status != "pending":
        raise HTTPException(
            status_code=400, detail="Cannot add items to a non-pending order"
        )

    # Check if the product and variant exist
    product = db.query(Product).filter(Product.product_id == product_id).first()
    variant = (
        db.query(ProductVariant).filter(ProductVariant.variant_id == variant_id).first()
    )

    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    if not variant:
        raise HTTPException(status_code=404, detail="Variant not found")

    # Check stock availability before adding the item
    if product.stock_quantity < quantity:
        raise HTTPException(status_code=400, detail="Not enough stock for product")
    if variant.stock_quantity < quantity:
        raise HTTPException(status_code=400, detail="Not enough stock for variant")

    # Decrease stock quantity
    product.stock_quantity -= quantity
    variant.stock_quantity -= quantity
    db.commit()

    total_price = (product.price + variant.additional_price) * quantity
    order_item = OrderItem(
        order_id=order_id,
        product_id=product.product_id,
        variant_id=variant.variant_id,
        quantity=quantity,
        price=total_price,
    )

    db.add(order_item)
    db.commit()
    db.refresh(order_item)

    # Recalculate the total amount of the order
    total_amount = sum(
        item.price
        for item in db.query(OrderItem).filter(OrderItem.order_id == order_id).all()
    )
    order.total_amount = total_amount
    db.commit()

    return order_item


def remove_item_from_order_service(db: Session, order_item_id: int):
    # Retrieve the order item to be removed
    order_item = db.query(OrderItem).filter(OrderItem.item_id == order_item_id).first()

    if not order_item:
        raise HTTPException(status_code=404, detail="Order item not found")

    # Get the associated order
    order = db.query(Order).filter(Order.order_id == order_item.order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Associated order not found")

    # Start a transaction to safely update stock quantities
    try:
        product = (
            db.query(Product)
            .filter(Product.product_id == order_item.product_id)
            .first()
        )
        variant = (
            db.query(ProductVariant)
            .filter(ProductVariant.variant_id == order_item.variant_id)
            .first()
        )

        if product:
            product.stock_quantity += order_item.quantity
        if variant:
            variant.stock_quantity += order_item.quantity

        # Commit the stock updates
        db.commit()

        # Delete the item from the order
        db.delete(order_item)
        db.commit()

        # Recalculate the total amount after deletion
        remaining_items = (
            db.query(OrderItem).filter(OrderItem.order_id == order.order_id).all()
        )
        new_total = sum(item.price for item in remaining_items)

        order.total_amount = new_total
        db.commit()

        return {
            "detail": "Item removed successfully",
            "order": order,
            "order_item": order_item,
        }

    except SQLAlchemyError as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


def cancel_order_service(db: Session, order_id: int, user_id: int):
    order = db.query(Order).filter(Order.order_id == order_id).first()

    if not order or order.user_id != user_id:
        raise HTTPException(
            status_code=403, detail="Not authorized to cancel this order"
        )

    if order.status != "pending":
        raise HTTPException(
            status_code=400, detail="Only pending orders can be canceled"
        )

    # Start a transaction to safely update stock quantities
    try:
        # Get all order items and restore stock quantities to the products and variants
        order_items = db.query(OrderItem).filter(OrderItem.order_id == order_id).all()

        for order_item in order_items:
            product = (
                db.query(Product)
                .filter(Product.product_id == order_item.product_id)
                .first()
            )
            variant = (
                db.query(ProductVariant)
                .filter(ProductVariant.variant_id == order_item.variant_id)
                .first()
            )

            if product:
                product.stock_quantity += order_item.quantity
            if variant:
                variant.stock_quantity += order_item.quantity

        # Commit the stock updates
        db.commit()

        # Cancel the order
        order.status = "cancelled"
        db.commit()
        db.refresh(order)

        return {"detail": "Order canceled successfully", "order_id": order_id}

    except SQLAlchemyError as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


def track_order_service(db: Session, tracking_number: str):
    order = db.query(Order).filter(Order.tracking_number == tracking_number).first()

    if not order:
        raise HTTPException(status_code=404, detail="Tracking number not found")

    return {
        "tracking_number": tracking_number,
        "status": order.status,
        "order_id": order.order_id,
        "placed_on": order.order_date,
    }
