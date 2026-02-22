# models/categories.py

from pydantic import BaseModel
from typing import Optional


class CategoryBase(BaseModel):
    name: str
    description: Optional[str] = None
    image_data: Optional[str] = None  # Store as a string (Base64 encoded)


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(CategoryBase):
    name: Optional[str] = None
    description: Optional[str] = None
    image_data: Optional[str] = None  # This is Base64 encoded image data

    class Config:
        orm_mode = True
