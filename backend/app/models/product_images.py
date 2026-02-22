# pylint: disable=all
from pydantic import BaseModel
from typing import Optional


class ProductImageBase(BaseModel):
    product_id: int
    sort_order: Optional[int] = 0
    alt_text: Optional[str] = None


class ProductImageCreate(ProductImageBase):
    image_base64: str  # Send image as base64 string if needed


class ProductImageUpdate(BaseModel):
    sort_order: Optional[int] = None
    alt_text: Optional[str] = None
    image_base64: Optional[str] = None
