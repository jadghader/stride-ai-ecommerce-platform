// productImagesApi.ts
import { fetchWithAuth } from "./fetchWithAuth"; // Assuming you have a fetchWithAuth function that handles authorization

// Fetch all images for a specific product
export const getProductImages = async (productId: number) => {
  return await fetchWithAuth(`/product/images/${productId}/`, {
    method: "GET",
  });
};

// Add a new image for a specific product
export const addProductImage = async (productId: number, imageData: object) => {
  return await fetchWithAuth(`/product/images/add/${productId}`, {
    method: "POST",
    body: JSON.stringify(imageData),
  });
};

export const editProductImage = async (imageId: number, imageData: object) => {
  return await fetchWithAuth(`/product/images/edit/${imageId}`, {
    method: "POST",
    body: JSON.stringify(imageData),
  });
};
// Delete a specific image by its ID
export const deleteProductImage = async (imageId: number) => {
  return await fetchWithAuth(`/product/images/delete/${imageId}`, {
    method: "POST",
  });
};
