// cartApi.ts
import { fetchWithAuth } from "./fetchWithAuth";

export const getCart = async () => {
  const url = `/cart/`;
  return await fetchWithAuth(url, {
    method: "GET",
  });
};

export const addToCart = async (cartData: object) => {
  const url = `/cart/add`;
  const response = await fetchWithAuth(url, {
    method: "POST",
    body: JSON.stringify(cartData),
  });
  return response;
};

export const updateCart = async (itemId: number, cartData: object) => {
  return await fetchWithAuth(`/cart/update/${itemId}`, {
    method: "POST",
    body: JSON.stringify(cartData),
  });
};

export const deleteItem = async (itemId: number) => {
  return await fetchWithAuth(`/cart/remove/${itemId}`, {
    method: "POST",
  });
};

export const deleteCart = async () => {
  return await fetchWithAuth(`/cart/clear`, {
    method: "POST",
  });
};
