# models/product_variants.py

from pydantic import BaseModel
from typing import Optional

class ProductVariantBase(BaseModel):
    product_id: int
    size: Optional[str] = None
    color: Optional[str] = None
    stock_quantity: Optional[int] = 0
    additional_price: Optional[float] = 0.00

class ProductVariantCreate(ProductVariantBase):
    pass

class ProductVariantUpdate(ProductVariantBase):
    product_id: Optional[int] = None
    size: Optional[str] = None
    color: Optional[str] = None
    stock_quantity: Optional[int] = None
    additional_price: Optional[float] = None

    class Config:
        orm_mode = True
