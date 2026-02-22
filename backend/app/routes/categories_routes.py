# pylint: disable=all
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from auth.security import get_current_user
from utils.image_utils import convert_base64_to_bytes
from models.categories import CategoryCreate, CategoryUpdate
from services.categories_services import (
    create_category_service,
    update_category_service,
    delete_category_service,
    get_categories_service,
)
from config.database import get_db, Base

Users = Base.classes.users
router = APIRouter()


@router.get("/")
async def get_all_categories(db: Session = Depends(get_db)):
    categories = get_categories_service(db)
    return categories


@router.post("/create")
async def add_category(
    category: CategoryCreate,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    if current_user.role not in ["admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Permission denied")

    image_bytes = convert_base64_to_bytes(category.image_data)

    return create_category_service(db, category, image_bytes)


@router.post("/edit/{category_id}")
async def update_category(
    category_id: int,
    category: CategoryUpdate,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    if current_user.role not in ["admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Permission denied")
    
    image_bytes = convert_base64_to_bytes(category.image_data) if category.image_data else None

    # Call service to update category
    updated_category = update_category_service(db, category_id, category, image_bytes)

    if updated_category is None:
        raise HTTPException(status_code=404, detail="Category not found")

    return updated_category


@router.post("/delete/{category_id}")
async def delete_category(
    category_id: int,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    if current_user.role not in ["admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Permission denied")

    deleted_category =  delete_category_service(db, category_id)
    if not deleted_category:
        raise HTTPException(status_code=404, detail="Category not found")

    return {"detail": "Category deleted successfully"}
