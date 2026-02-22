from pydantic import BaseModel, Field
from typing import List


class ProductDetailSchema(BaseModel):
    product_id: int
    variant_id: int
    quantity: int


class CreateOrderSchema(BaseModel):
    address_id: int
    product_details: List[ProductDetailSchema]


class UpdateOrderStatusSchema(BaseModel):
    new_status: str = Field(..., example="shipped")


class AddOrderItemSchema(BaseModel):
    product_id: int
    variant_id: int
    quantity: int
