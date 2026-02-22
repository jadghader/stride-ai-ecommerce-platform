# pylint: disable=all
from typing import Optional
from sqlalchemy.orm import Session
from utils.image_utils import convert_bytes_to_base64
from models.categories import CategoryCreate, CategoryUpdate
from sqlalchemy.exc import SQLAlchemyError
from config.database import Base

Categories = Base.classes.categories


def get_categories_service(db: Session):
    """Fetch all categories, ensuring image_data is in base64 format."""
    categories = db.query(Categories).all()
    # Convert image_data to base64 for each category
    for category in categories:
        if category.image_data:
            category.image_data = convert_bytes_to_base64(category.image_data)
    return categories


def create_category_service(
    db: Session, category: CategoryCreate, image_bytes: Optional[bytes] = None
):
    """Create a new category, including optional image bytes."""
    db_category = Categories(
        name=category.name,
        description=category.description,
        image_data=image_bytes,  # Use the image bytes passed to the function
    )
    try:
        db.add(db_category)
        db.commit()
        db.refresh(db_category)
        if db_category.image_data:
            db_category.image_data = convert_bytes_to_base64(db_category.image_data)
        return db_category
    except SQLAlchemyError:
        db.rollback()
        raise


def update_category_service(
    db: Session,
    category_id: int,
    category: CategoryUpdate,
    image_bytes: Optional[bytes] = None,
):
    """Update an existing category, including optional image bytes."""
    db_category = (
        db.query(Categories).filter(Categories.category_id == category_id).first()
    )

    if db_category:
        # Update fields if provided
        if category.name:
            db_category.name = category.name
        if category.description:
            db_category.description = category.description
        if image_bytes:  # Only update the image_data if provided
            db_category.image_data = image_bytes
        db.commit()
        db.refresh(db_category)

        # Convert image_data to base64 before returning
        if db_category.image_data:
            db_category.image_data = convert_bytes_to_base64(db_category.image_data)
        return db_category
    return None


def delete_category_service(db: Session, category_id: int):
    """Delete a category by ID."""
    db_category = (
        db.query(Categories).filter(Categories.category_id == category_id).first()
    )
    if db_category:
        db.delete(db_category)
        db.commit()
        return True
    return False
