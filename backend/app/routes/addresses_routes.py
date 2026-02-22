# pylint: disable=all
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from models.addresses import AddressCreate, AddressUpdate
from config.database import get_db
from services.addresses_services import (
    create_address,
    get_address_by_id,
    get_addresses,
    get_default_address,
    update_address,
    delete_address,
    set_default_address,
)
from auth.security import get_current_user
from config.database import Base

Addresses = Base.classes.addresses
Users = Base.classes.users

router = APIRouter()


# Get current user's addresses
@router.get("/get")
async def get_current_user_addresses(
    db: Session = Depends(get_db), current_user: Users = Depends(get_current_user)
):
    return get_addresses(db, current_user.user_id)


@router.get("/default")
async def get_current_user_default_address(
    db: Session = Depends(get_db), current_user: Users = Depends(get_current_user)
):
    default_address = get_default_address(db, current_user.user_id)
    return default_address


@router.get("/{address_id}")
async def get_address_by_id_api(
    address_id: int,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    address = get_address_by_id(db, address_id)
    if not address:
        raise HTTPException(status_code=404, detail="Address not found")
    if (
        current_user.role not in ("admin", "super_admin")
        and address.user_id != current_user.user_id
    ):
        raise HTTPException(
            status_code=403, detail="Not authorized to view this address"
        )
    return address


# Create a new address
@router.post("/create", status_code=status.HTTP_201_CREATED)
async def create_address_route(
    address: AddressCreate,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    new_address = create_address(db, current_user.user_id, address)
    return new_address


# Update an existing address
@router.post("/edit/{address_id}")
async def update_address_route(
    address_id: int,
    address: AddressUpdate,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    updated_address = update_address(db, address_id, address, current_user.user_id)
    if updated_address:
        return updated_address
    raise HTTPException(status_code=404, detail="Address not found or not authorized")


# Delete an address
@router.post("/delete/{address_id}")
async def delete_address_route(
    address_id: int,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    deleted_address = delete_address(db, address_id, current_user.user_id)
    if deleted_address:
        return {"message": "Address has been deleted successfully."}
    raise HTTPException(status_code=404, detail="Address not found or not authorized")


# Set an address as the default address
@router.post("/set-default/{address_id}")
async def set_default_address_route(
    address_id: int,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    updated_address = set_default_address(db, address_id, current_user.user_id)
    if updated_address:
        return {"message": "Address set as default successfully."}
    raise HTTPException(status_code=404, detail="Address not found or not authorized")
