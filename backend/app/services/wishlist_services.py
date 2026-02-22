# pylint: disable=all
from sqlalchemy.orm import Session
from fastapi import HTTPException
from models.wishlist import WishlistItemCreate
from config.database import Base

Wishlists = Base.classes.wishlist
WishlistItems = Base.classes.wishlist_items
Products = Base.classes.products
ProductVariants = Base.classes.product_variants


def get_or_create_wishlist(db: Session, user_id: int):
    wishlist = db.query(Wishlists).filter_by(user_id=user_id).first()
    if not wishlist:
        wishlist = Wishlists(user_id=user_id)
        db.add(wishlist)
        db.commit()
        db.refresh(wishlist)
    return wishlist


def get_wishlist_items(db: Session, user_id: int):
    wishlist = get_or_create_wishlist(db, user_id)
    return db.query(WishlistItems).filter_by(wishlist_id=wishlist.wishlist_id).all()


def add_item_to_wishlist(db: Session, user_id: int, item: WishlistItemCreate):
    wishlist = get_or_create_wishlist(db, user_id)

    # ✅ Validate product exists
    product = db.query(Products).filter_by(product_id=item.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    # ✅ Validate variant (if provided)
    if item.variant_id is not None:
        variant = (
            db.query(ProductVariants).filter_by(variant_id=item.variant_id).first()
        )
        if not variant or variant.product_id != item.product_id:
            raise HTTPException(status_code=400, detail="Invalid product variant")

    # Avoid duplicate entries
    existing = (
        db.query(WishlistItems)
        .filter_by(
            wishlist_id=wishlist.wishlist_id,
            product_id=item.product_id,
            variant_id=item.variant_id,
        )
        .first()
    )

    if existing:
        return existing  # Already in wishlist

    wishlist_item = WishlistItems(
        wishlist_id=wishlist.wishlist_id,
        product_id=item.product_id,
        variant_id=item.variant_id,
    )

    db.add(wishlist_item)
    db.commit()
    db.refresh(wishlist_item)
    return wishlist_item


def remove_wishlist_item(db: Session, user_id: int, item_id: int):
    wishlist = get_or_create_wishlist(db, user_id)
    item = (
        db.query(WishlistItems)
        .filter_by(wishlist_id=wishlist.wishlist_id, item_id=item_id)
        .first()
    )

    if not item:
        return False

    db.delete(item)
    db.commit()
    return True
