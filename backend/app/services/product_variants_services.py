# pylint: disable=all

from fastapi import HTTPException
from sqlalchemy.orm import Session
from models.product_variants import ProductVariantCreate, ProductVariantUpdate
from sqlalchemy.exc import SQLAlchemyError
from config.database import Base
from sqlalchemy import func  #

ProductVariants = Base.classes.product_variants
Products = Base.classes.products


def get_variants_service(db: Session, product_id: int):
    return (
        db.query(ProductVariants).filter(ProductVariants.product_id == product_id).all()
    )


def create_variant_service(db: Session, variant: ProductVariantCreate):
    product = (
        db.query(Products).filter(Products.product_id == variant.product_id).first()
    )
    if not product:
        raise HTTPException(status_code=404, detail="Product ID not found.")

    total_allocated_stock = (
        db.query(func.sum(ProductVariants.stock_quantity))
        .filter(ProductVariants.product_id == variant.product_id)
        .scalar()
        or 0
    )

    if total_allocated_stock + variant.stock_quantity > product.stock_quantity:
        raise HTTPException(
            status_code=400,
            detail=f"Total variant stock ({total_allocated_stock + variant.stock_quantity}) exceeds product stock ({product.stock_quantity}).",
        )

    # Step 4: Create and add the variant
    db_variant = ProductVariants(
        product_id=variant.product_id,
        size=variant.size,
        color=variant.color,
        stock_quantity=variant.stock_quantity,
        additional_price=variant.additional_price,
    )
    try:
        db.add(db_variant)
        db.commit()
        db.refresh(db_variant)
        return db_variant
    except SQLAlchemyError:
        db.rollback()
        raise


def update_variant_service(db: Session, variant_id: int, variant: ProductVariantUpdate):
    db_variant = (
        db.query(ProductVariants)
        .filter(ProductVariants.variant_id == variant_id)
        .first()
    )

    if not db_variant:
        return None

    product = (
        db.query(Products).filter(Products.product_id == db_variant.product_id).first()
    )

    if not product:
        raise HTTPException(status_code=404, detail="Product not found.")

    if variant.stock_quantity is not None:
        # Sum of all other variants except the one being updated
        other_variants_total = (
            db.query(func.sum(ProductVariants.stock_quantity))
            .filter(
                ProductVariants.product_id == db_variant.product_id,
                ProductVariants.variant_id != variant_id,
            )
            .scalar()
            or 0
        )

        new_total = other_variants_total + variant.stock_quantity

        if new_total > product.stock_quantity:
            raise HTTPException(
                status_code=400,
                detail=(
                    f"Total variant stock ({new_total}) exceeds product stock "
                    f"({product.stock_quantity})."
                ),
            )

        db_variant.stock_quantity = variant.stock_quantity

    if variant.size:
        db_variant.size = variant.size
    if variant.color:
        db_variant.color = variant.color
    if variant.additional_price is not None:
        db_variant.additional_price = variant.additional_price

    try:
        db.commit()
        db.refresh(db_variant)
        return db_variant
    except SQLAlchemyError:
        db.rollback()
        raise


def delete_variant_service(db: Session, variant_id: int):
    db_variant = (
        db.query(ProductVariants)
        .filter(ProductVariants.variant_id == variant_id)
        .first()
    )
    if db_variant:
        db.delete(db_variant)
        db.commit()
        return True
    return False
