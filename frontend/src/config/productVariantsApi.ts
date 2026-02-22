// productVariantApi.ts
import { fetchWithAuth } from "./fetchWithAuth"; // Assuming you have a fetchWithAuth function that handles authorization

export const getProductVariants = async (productId: number) => {
  const url = `/product_variants/variants/${productId}`; // Endpoint to fetch variants by product ID
  return await fetchWithAuth(url, {
    method: "GET",
  });
};
export const createProductVariant = async (variantData: object) => {
  return await fetchWithAuth(`/product_variants/create`, {
    method: "POST",
    body: JSON.stringify(variantData),
  });
};

export const updateProductVariant = async (
  variantId: number,
  variantData: object
) => {
  return await fetchWithAuth(`/product_variants/edit/${variantId}`, {
    method: "POST",
    body: JSON.stringify(variantData),
  });
};

export const deleteProductVariant = async (variantId: number) => {
  return await fetchWithAuth(`/product_variants/delete/${variantId}`, {
    method: "POST",
  });
};
