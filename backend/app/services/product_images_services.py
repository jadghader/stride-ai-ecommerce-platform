# pylint: disable=all

from fastapi import HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from utils.image_utils import convert_base64_to_bytes, convert_bytes_to_base64
from config.database import Base

Product = Base.classes.products
ProductImage = Base.classes.product_images


def get_product_images_service(db: Session, product_id: int):
    images = (
        db.query(ProductImage)
        .filter(ProductImage.product_id == product_id)
        .order_by(ProductImage.sort_order)
        .all()
    )
    return [
        {
            "image_id": img.image_id,
            "image_base64": convert_bytes_to_base64(img.image_data),
            "sort_order": img.sort_order,
            "alt_text": img.alt_text,
        }
        for img in images
    ]


def add_product_image_service(
    db: Session,
    product_id: int,
    image_data_base64: str,
    sort_order: int = 0,
    alt_text: str = None,
):
    # Convert base64 to bytes before saving
    image_bytes = convert_base64_to_bytes(image_data_base64)
    if not image_bytes:
        raise HTTPException(status_code=400, detail="Invalid base64 image data")

    # Check if the product exists
    product = db.query(Product).filter(Product.product_id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    new_image = ProductImage(
        product_id=product_id,
        image_data=image_bytes,
        sort_order=sort_order,
        alt_text=alt_text,
    )

    try:
        db.add(new_image)
        db.commit()
        db.refresh(new_image)
        return {
            "image_id": new_image.image_id,
            "image_base64": convert_bytes_to_base64(new_image.image_data),
            "sort_order": new_image.sort_order,
            "alt_text": new_image.alt_text,
        }
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(status_code=500, detail="Could not add image")


def update_product_image_service(
    db: Session,
    image_id: int,
    image_data_base64: str,
    sort_order: int = 0,
    alt_text: str = None,
):
    image = db.query(ProductImage).filter(ProductImage.image_id == image_id).first()
    if not image:
        raise HTTPException(status_code=404, detail="Image not found")

    # Convert base64 to bytes before updating
    image_bytes = convert_base64_to_bytes(image_data_base64)
    if not image_bytes:
        raise HTTPException(status_code=400, detail="Invalid base64 image data")

    # Update the image fields
    image.image_data = image_bytes
    image.sort_order = sort_order
    image.alt_text = alt_text

    try:
        db.commit()
        db.refresh(image)
        return {
            "image_id": image.image_id,
            "image_base64": convert_bytes_to_base64(image.image_data),
            "sort_order": image.sort_order,
            "alt_text": image.alt_text,
        }
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(status_code=500, detail="Could not update image")


def delete_product_image_service(db: Session, image_id: int):
    image = db.query(ProductImage).filter(ProductImage.image_id == image_id).first()
    if not image:
        raise HTTPException(status_code=404, detail="Image not found")

    try:
        db.delete(image)
        db.commit()
        return {"detail": "Image deleted successfully"}
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(status_code=500, detail="Could not delete image")
