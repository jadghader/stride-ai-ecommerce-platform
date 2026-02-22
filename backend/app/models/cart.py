from pydantic import BaseModel, Field


class AddItemSchema(BaseModel):
    product_id: int = Field(..., gt=0)
    variant_id: int = Field(..., gt=0)
    quantity: int = Field(..., gt=0, description="Quantity must be greater than 0")


class UpdateItemSchema(BaseModel):
    quantity: int = Field(..., gt=0, description="Quantity must be greater than 0")