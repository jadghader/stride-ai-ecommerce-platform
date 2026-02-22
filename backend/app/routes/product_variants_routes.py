# pylint: disable=all

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from auth.security import get_current_user
from models.product_variants import ProductVariantCreate, ProductVariantUpdate
from services.product_variants_services import (
    create_variant_service,
    update_variant_service,
    delete_variant_service,
    get_variants_service,
)
from config.database import get_db, Base

Users = Base.classes.users

router = APIRouter()


@router.get("/variants/{product_id}")
async def get_variants_for_product(product_id: int, db: Session = Depends(get_db)):
    # Get variants for the specific product
    variants = get_variants_service(db, product_id)

    if not variants:
        raise HTTPException(
            status_code=404, detail="No variants found for this product"
        )

    return variants


@router.post("/create")
async def add_variant(
    variant: ProductVariantCreate,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    if current_user.role not in ["admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Permission denied")

    return create_variant_service(db, variant)


@router.post("/edit/{variant_id}")
async def update_variant(
    variant_id: int,
    variant: ProductVariantUpdate,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    if current_user.role not in ["admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Permission denied")

    # Check if the variant exists before updating
    db_variant = update_variant_service(db, variant_id, variant)
    if not db_variant:
        raise HTTPException(status_code=404, detail="Variant not found")
    return db_variant


@router.post("/delete/{variant_id}")
async def delete_variant(
    variant_id: int,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    if current_user.role not in ["admin", "super_admin"]:
        raise HTTPException(status_code=403, detail="Permission denied")

    # Check if the variant exists before deletion
    deleted = delete_variant_service(db, variant_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Variant not found")
    return {"detail": "Variant deleted successfully"}
