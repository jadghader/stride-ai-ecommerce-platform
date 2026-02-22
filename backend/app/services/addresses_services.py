# pylint: disable=all
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from models.addresses import AddressCreate, AddressUpdate
from config.database import Base

Addresses = Base.classes.addresses


# Get all addresses for a specific user
def get_addresses(db: Session, user_id: int):
    return db.query(Addresses).filter(Addresses.user_id == user_id).all()


def get_default_address(db: Session, user_id: int):
    return (
        db.query(Addresses)
        .filter(Addresses.user_id == user_id, Addresses.is_default == 1)
        .first()
    )


def get_address_by_id(db: Session, address_id: int):
    return db.query(Addresses).filter(Addresses.address_id == address_id).first()


# Create a new address for a user
def create_address(db: Session, user_id: int, address: AddressCreate):
    db_address = Addresses(
        user_id=user_id,
        address_line1=address.address_line1,
        city=address.city,
        state=address.state,
        country=address.country,
        postal_code=address.postal_code,
    )
    try:
        db.add(db_address)
        db.commit()
        db.refresh(db_address)
        return db_address
    except SQLAlchemyError:
        db.rollback()
        raise


# Update an existing address
def update_address(db: Session, address_id: int, address: AddressUpdate, user_id: int):
    db_address = (
        db.query(Addresses)
        .filter(Addresses.address_id == address_id, Addresses.user_id == user_id)
        .first()
    )
    if db_address:
        if address.address_line1:
            db_address.address_line1 = address.address_line1
        if address.city:
            db_address.city = address.city
        if address.state:
            db_address.state = address.state
        if address.country:
            db_address.country = address.country
        if address.postal_code:
            db_address.postal_code = address.postal_code

        db.commit()
        db.refresh(db_address)
        return db_address
    return None


# Delete an address
def delete_address(db: Session, address_id: int, user_id: int):
    db_address = (
        db.query(Addresses)
        .filter(Addresses.address_id == address_id, Addresses.user_id == user_id)
        .first()
    )
    if db_address:
        db.delete(db_address)
        db.commit()
        return True
    return False


def set_default_address(db: Session, address_id: int, user_id: int):
    # First, unset the current default address for the user
    db.query(Addresses).filter(Addresses.user_id == user_id).update(
        {"is_default": False}
    )
    db.commit()

    # Then, fetch the new address to set as default
    db_address = (
        db.query(Addresses)
        .filter(Addresses.address_id == address_id, Addresses.user_id == user_id)
        .first()
    )

    if db_address:
        db_address.is_default = True
        db.commit()
        db.refresh(db_address)
        return db_address

    return None
