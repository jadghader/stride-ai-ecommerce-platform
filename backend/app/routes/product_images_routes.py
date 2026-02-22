# pylint: disable=all

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from auth.security import get_current_user
from models.product_images import ProductImageCreate, ProductImageUpdate
from services.product_images_services import (
    add_product_image_service,
    get_product_images_service,
    update_product_image_service,
    delete_product_image_service,
)
from config.database import get_db, Base

Users = Base.classes.users

router = APIRouter()


@router.get("/{product_id}/")
async def get_images(product_id: int, db: Session = Depends(get_db)):
    return get_product_images_service(db, product_id)


@router.post("/add/{product_id}")
async def add_image(
    product_id: int,
    image: ProductImageCreate,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    if current_user.role not in ["admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Permission denied")

    return add_product_image_service(
        db, product_id, image.image_base64, image.sort_order, image.alt_text
    )


@router.post("/edit/{image_id}")
async def update_image(
    image_id: int,
    image: ProductImageUpdate,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    if current_user.role not in ["admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Permission denied")

    return update_product_image_service(
        db, image_id, image.image_base64, image.sort_order, image.alt_text
    )


@router.post("/delete/{image_id}")
async def delete_image(
    image_id: int,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    if current_user.role not in ["admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Permission denied")

    return delete_product_image_service(db, image_id)
