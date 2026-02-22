# pylint: disable=all
from fastapi import APIRouter

from routes import (
    auth_routes,
    user_routes,
    admin_routes,
    addresses_routes,
    admin_address_routes,
    categories_routes,
    product_variants_routes,
    products_routes,
    product_images_routes,
    cart_routes,
    wishlist_routes,
    chat_routes,
    order_routes,
)

api_router = APIRouter()
api_router.include_router(user_routes.router, prefix="/users", tags=["Users"])
api_router.include_router(
    admin_routes.router, prefix="/admin/users", tags=["Admin Users"]
)
api_router.include_router(auth_routes.router, prefix="/auth", tags=["Auth"])
api_router.include_router(
    addresses_routes.router, prefix="/addresses", tags=["Addresses"]
)
api_router.include_router(
    admin_address_routes.router, prefix="/admin/addresses", tags=["Admin Addresses"]
)
api_router.include_router(
    categories_routes.router, prefix="/category", tags=["Category"]
)
api_router.include_router(products_routes.router, prefix="/products", tags=["Products"])
api_router.include_router(
    product_variants_routes.router,
    prefix="/product_variants",
    tags=["Product Variants"],
)
api_router.include_router(
    product_images_routes.router, prefix="/product/images", tags=["Image Products"]
)
api_router.include_router(cart_routes.router, prefix="/cart", tags=["Carts"])
api_router.include_router(wishlist_routes.router, prefix="/wishlist", tags=["Wishlist"])
api_router.include_router(chat_routes.router, prefix="/chatbot", tags=["Chat"])
api_router.include_router(order_routes.router, prefix="/order", tags=["Orders"])
