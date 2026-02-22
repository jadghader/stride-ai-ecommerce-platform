# pylint: disable=all
import random
from typing import Optional
from fastapi import HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from models.products import ProductCreate, ProductUpdate
from config.database import Base, get_db

Products = Base.classes.products
Categories = Base.classes.categories


async def get_three_products_service_for_ai():
    db: Session = next(get_db())
    all_products = db.query(Products).all()
    random_products = random.sample(all_products, min(3, len(all_products)))
    return [serialize_product(p) for p in random_products]


async def get_featured_product_service_for_ai():
    db: Session = next(get_db())
    featured_products = db.query(Products).filter(Products.is_featured == 1).all()
    if not featured_products:
        return

    selected = random.choice(featured_products)
    return serialize_product(selected)


async def get_products_by_category_name_service_for_ai(category_name: str):
    print(category_name)
    db: Session = next(get_db())
    category = db.query(Categories).filter(Categories.name == category_name).first()
    if not category:
        return "Category '{category_name}' not found"

    products = (
        db.query(Products).filter(Products.category_id == category.category_id).limit(5).all()
    )

    return [serialize_product(p) for p in products]


################ API ###########################
def get_products_service(
    db: Session, category_id: int = None, skip: int = 0, limit: int = 10
):
    """Fetch products, optionally filtered by category with pagination."""
    query = db.query(Products)

    if category_id:
        query = query.filter(Products.category_id == category_id)

    return query.offset(skip).limit(limit).all()


def get_product_by_id_service(db: Session, product_id: int):
    return db.query(Products).filter(Products.product_id == product_id).first()


def get_products_count_service(db: Session, category_id: Optional[int] = None) -> int:
    """Fetch the total number of products, optionally filtered by category."""
    query = db.query(Products)

    # Filter by category if provided
    if category_id:
        query = query.filter(Products.category_id == category_id)

    # Get the total count of matching products
    total_count = query.count()

    return total_count


def create_product_service(db: Session, product: ProductCreate):
    """Create a new product without image data."""
    category = (
        db.query(Categories)
        .filter(Categories.category_id == product.category_id)
        .first()
    )
    if not category:
        raise HTTPException(status_code=400, detail="Category ID not found")

    db_product = Products(
        category_id=product.category_id,
        name=product.name,
        description=product.description,
        price=product.price,
        stock_quantity=product.stock_quantity,
        is_featured=product.is_featured,
    )
    try:
        db.add(db_product)
        db.commit()
        db.refresh(db_product)
        return db_product
    except SQLAlchemyError:
        db.rollback()
        raise


def update_product_service(db: Session, product_id: int, product: ProductUpdate):
    """Update an existing product."""
    db_product = db.query(Products).filter(Products.product_id == product_id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")

    if product.category_id:
        category = (
            db.query(Categories)
            .filter(Categories.category_id == product.category_id)
            .first()
        )
        if not category:
            raise HTTPException(status_code=400, detail="Category ID not found")

    if product.category_id:
        db_product.category_id = product.category_id
    if product.name:
        db_product.name = product.name
    if product.description:
        db_product.description = product.description
    if product.price is not None:
        db_product.price = product.price
    if product.stock_quantity is not None:
        db_product.stock_quantity = product.stock_quantity
    if product.is_featured is not None:
        db_product.is_featured = product.is_featured

    try:
        db.commit()
        db.refresh(db_product)
        return db_product
    except SQLAlchemyError as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


def delete_product_service(db: Session, product_id: int):
    """Delete a product by ID."""
    db_product = db.query(Products).filter(Products.product_id == product_id).first()
    if db_product:
        db.delete(db_product)
        db.commit()
        return True
    return False


def serialize_product(product: Products):
    return {
        "name": product.name,
        "stock_quantity": product.stock_quantity,
        "description": product.description,
        "price": product.price,
        "is_featured": product.is_featured,
    }
