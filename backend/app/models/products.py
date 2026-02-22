# models/products.py

from pydantic import BaseModel
from typing import Optional


class ProductBase(BaseModel):
    category_id: int
    name: str
    description: Optional[str] = None
    price: float
    stock_quantity: Optional[int] = 0
    is_featured: Optional[bool] = False


class ProductCreate(ProductBase):
    pass


class ProductUpdate(ProductBase):
    category_id: Optional[int] = None
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    stock_quantity: Optional[int] = None
    is_featured: Optional[bool] = None

    class Config:
        orm_mode = True

class DescriptionRequest(BaseModel):
    title: str
    category: str