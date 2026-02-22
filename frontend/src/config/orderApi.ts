// orderApi.ts
import { fetchWithAuth } from "./fetchWithAuth";

// ✅ Create order
export const createOrder = async (orderData: object) => {
  return await fetchWithAuth(`/order/create`, {
    method: "POST",
    body: JSON.stringify(orderData),
  });
};

// ✅ Get orders of a user
export const getUserOrders = async () => {
  return await fetchWithAuth(`/order/user`, {
    method: "GET",
  });
};

// ✅ Get specific order details
export const getOrderById = async (orderId: number) => {
  return await fetchWithAuth(`/order/${orderId}`, {
    method: "GET",
  });
};
export const getAdminOrderById = async (orderId: number) => {
  return await fetchWithAuth(`/order/admin/${orderId}`, {
    method: "GET",
  });
};

// ✅ Get all orders (admin only)
export const getAllOrders = async () => {
  return await fetchWithAuth(`/order/`, {
    method: "GET",
  });
};

// ✅ Update order status (admin only)
export const updateOrderStatus = async (
  orderId: number,
  statusData: object
) => {
  return await fetchWithAuth(`/order/update/${orderId}`, {
    method: "POST",
    body: JSON.stringify(statusData),
  });
};

// ✅ Delete order
export const deleteOrder = async (orderId: number) => {
  return await fetchWithAuth(`/order/delete/${orderId}`, {
    method: "POST",
  });
};

// ✅ Add item to order
export const addItemToOrder = async (orderId: number, itemData: object) => {
  return await fetchWithAuth(`/order/add/${orderId}`, {
    method: "POST",
    body: JSON.stringify(itemData),
  });
};

// ✅ Remove item from order (admin only)
export const removeOrderItem = async (orderItemId: number) => {
  return await fetchWithAuth(`/order/remove/${orderItemId}`, {
    method: "POST",
  });
};

// ✅ Cancel order (user only)
export const cancelOrder = async (orderId: number) => {
  return await fetchWithAuth(`/order/cancel/${orderId}`, {
    method: "POST",
  });
};

// ✅ Track order (no auth)
export const trackOrder = async (trackingNumber: string) => {
  return await fetchWithAuth(`/order/track/${trackingNumber}`);
};
