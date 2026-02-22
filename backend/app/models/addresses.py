from typing import Optional
from pydantic import BaseModel, Field


class AddressBase(BaseModel):
    address_line1: str = Field(..., max_length=255)  # Mapping to address_line1
    city: str
    state: str
    country: str = "LBN"  # Default to Lebanon
    postal_code: str


class AddressCreate(AddressBase):
    pass


class AddressUpdate(AddressBase):
    address_line1: Optional[str] = None  # Optional for update
    city: Optional[str] = None
    state: Optional[str] = None
    country: Optional[str] = None
    postal_code: Optional[str] = None
