# pylint:disable=all
from datetime import datetime, timezone
from fastapi import HTTPException
from sqlalchemy.orm import Session
from config.database import Base

Carts = Base.classes.carts
CartItems = Base.classes.cart_items
Products = Base.classes.products
ProductVariants = Base.classes.product_variants


def get_or_create_cart(db: Session, user_id: int):
    cart = db.query(Carts).filter(Carts.user_id == user_id).first()
    if not cart:
        cart = Carts(user_id=user_id)
        db.add(cart)
        db.commit()
        db.refresh(cart)
    return cart


def get_cart_items_service(db: Session, user_id: int):
    cart = get_or_create_cart(db, user_id)
    return db.query(CartItems).filter(CartItems.cart_id == cart.cart_id).all()


def add_item_to_cart_service(
    db: Session, user_id: int, product_id: int, variant_id: int, quantity: int
):
    if quantity <= 0:
        raise HTTPException(status_code=400, detail="Quantity must be positive")

    cart = get_or_create_cart(db, user_id)

    # Check if product exists
    product = db.query(Products).filter(Products.product_id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    # Check if variant exists and belongs to the product
    variant = (
        db.query(ProductVariants)
        .filter(
            ProductVariants.variant_id == variant_id,
            ProductVariants.product_id == product_id,
        )
        .first()
    )
    if not variant:
        raise HTTPException(
            status_code=404,
            detail="Variant not found for the given product",
        )

    # Check existing quantity in cart to prevent exceeding stock
    item = (
        db.query(CartItems)
        .filter(
            CartItems.cart_id == cart.cart_id,
            CartItems.product_id == product_id,
            CartItems.variant_id == variant_id,
        )
        .first()
    )

    existing_quantity = item.quantity if item else 0
    if existing_quantity + quantity > variant.stock_quantity:
        raise HTTPException(
            status_code=400,
            detail=f"Not enough stock. Available: {variant.stock_quantity - existing_quantity}",
        )

    if item:
        item.quantity += quantity
    else:
        item = CartItems(
            cart_id=cart.cart_id,
            product_id=product_id,
            variant_id=variant_id,
            quantity=quantity,
        )
        db.add(item)

    cart.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(item)
    return item


def update_item_quantity_service(
    db: Session, user_id: int, item_id: int, quantity: int
):
    cart = get_or_create_cart(db, user_id)
    item = (
        db.query(CartItems)
        .filter(CartItems.item_id == item_id, CartItems.cart_id == cart.cart_id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")

    if quantity <= 0:
        db.delete(item)
    else:
        # Get variant and validate stock
        variant = (
            db.query(ProductVariants)
            .filter(ProductVariants.variant_id == item.variant_id)
            .first()
        )
        if not variant or quantity > variant.stock_quantity:
            raise HTTPException(
                status_code=400,
                detail=f"Quantity exceeds available stock: {variant.stock_quantity if variant else 0}",
            )
        item.quantity = quantity

    cart.updated_at = datetime.now(timezone.utc)
    db.commit()
    return item


def remove_item_from_cart_service(db: Session, user_id: int, item_id: int):
    cart = get_or_create_cart(db, user_id)
    item = (
        db.query(CartItems)
        .filter(CartItems.item_id == item_id, CartItems.cart_id == cart.cart_id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")

    db.delete(item)
    cart.updated_at = datetime.now(timezone.utc)
    db.commit()
    return True


def clear_cart_items_service(db: Session, user_id: int):
    try:
        db.query(Carts).filter(Carts.user_id == user_id).delete()
        db.commit()
    except Exception as e:
        db.rollback()
        raise e
