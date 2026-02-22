# pylint: disable=all
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from models.addresses import AddressCreate, AddressUpdate
from config.database import get_db
from services.addresses_services import (
    get_addresses,
    create_address,
    update_address,
    delete_address,
    set_default_address,
)
from auth.security import get_current_user
from config.database import Base

Users = Base.classes.users
router = APIRouter()


@router.get(
    "/{user_id}",
)
async def get_user_addresses(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    if current_user.role not in ["admin", "super_admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Permission denied"
        )

    addresses = get_addresses(db, user_id)
    return addresses


@router.post(
    "/{user_id}",
)
async def create_user_address(
    user_id: int,
    address: AddressCreate,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    if current_user.role not in ["admin", "super_admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Permission denied"
        )

    db_address = create_address(db, user_id, address)
    if db_address:
        return db_address
    raise HTTPException(status_code=400, detail="Error creating address")


@router.post(
    "/{user_id}/{address_id}",
)
async def update_user_address(
    user_id: int,
    address_id: int,
    address: AddressUpdate,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    if current_user.role not in ["admin", "super_admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Permission denied"
        )

    db_address = update_address(db, address_id, address, user_id)
    if db_address:
        return db_address
    raise HTTPException(status_code=404, detail="Address not found")


@router.post("/{user_id}/{address_id}")
async def delete_user_address(
    user_id: int,
    address_id: int,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    if current_user.role not in ["admin", "super_admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Permission denied"
        )

    if delete_address(db, address_id, user_id):
        return {"message": "Address deleted successfully."}
    raise HTTPException(status_code=404, detail="Address not found")


@router.post(
    "/{user_id}/{address_id}/set_default",
)
async def set_default_user_address(
    user_id: int,
    address_id: int,
    db: Session = Depends(get_db),
    current_user: Users = Depends(get_current_user),
):
    if current_user.role not in ["admin", "super_admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Permission denied"
        )

    db_address = set_default_address(db, address_id, user_id)
    if db_address:
        return db_address
    raise HTTPException(status_code=404, detail="Address not found")
