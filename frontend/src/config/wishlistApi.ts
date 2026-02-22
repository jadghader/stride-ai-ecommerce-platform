// wishlistApi  .ts
import { fetchWithAuth } from "./fetchWithAuth";

export const getWishlist = async () => {
  const url = `/wishlist/`;
  return await fetchWithAuth(url, {
    method: "GET",
  });
};

export const addToWishlist = async (wishlistData: object) => {
  const url = `/wishlist/add`;
  const response = await fetchWithAuth(url, {
    method: "POST",
    body: JSON.stringify(wishlistData),
  });
  return response;
};

export const removeFromWishlist = async (itemId: number) => {
  return await fetchWithAuth(`/wishlist/remove/${itemId}`, {
    method: "POST",
  });
};
