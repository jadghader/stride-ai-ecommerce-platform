# pylint: disable=all

from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from auth.security import get_current_user
from services.openai_services import generate_description_completion
from middlewares.verify_api_key import get_api_key
from utils.image_utils import convert_base64_to_bytes
from models.products import DescriptionRequest, ProductCreate, ProductUpdate
from services.products_services import (
    create_product_service,
    get_product_by_id_service,
    get_products_count_service,
    update_product_service,
    delete_product_service,
    get_products_service,
)
from config.database import get_db, Base
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)

Users = Base.classes.users
router = APIRouter()


@router.get("/")
async def get_products(
    product_id: int = None,
    category_id: int = None,
    skip: int = 0,
    limit: int = 10,
    db: Session = Depends(get_db),
):
    if product_id is not None:
        product = get_product_by_id_service(db, product_id)
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        return product
    products = get_products_service(db, category_id=category_id, skip=skip, limit=limit)
    return products


@router.get("/total")
def get_total_products(
    category_id: Optional[int] = None, db: Session = Depends(get_db)
):
    """Get the total number of products, optionally filtered by category."""
    total_count = get_products_count_service(db, category_id)
    return {"total": total_count}


@router.post("/create")
async def add_product(
    product: ProductCreate,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    if current_user.role not in ["admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Permission denied")

    return create_product_service(db, product)


@router.post("/edit/{product_id}")
async def update_product(
    product_id: int,
    product: ProductUpdate,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    if current_user.role not in ["admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Permission denied")

    db_product = update_product_service(db, product_id, product)
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")
    return db_product


@router.post("/delete/{product_id}")
async def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    if current_user.role not in ["admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Permission denied")

    deleted = delete_product_service(db, product_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"detail": "Product deleted successfully"}


@router.post(
    "/description/generate",
)
@limiter.limit("3/30seconds")
async def generate_description(
    request: Request,
    body: DescriptionRequest,
    current_user: Users = Depends(get_current_user),
    x_api_key: str = Depends(get_api_key),
):
    if current_user.role not in ["admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Permission denied")

    try:
        return await generate_description_completion(body.title, body.category)

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
