// productsApi.ts
import { X_API_KEY } from "./apiConfig";
import { fetchWithAuth } from "./fetchWithAuth";

// ✅ Get products (optionally with category filter, pagination)
export const getProducts = async (
  params: {
    product_id?: number;
    category_id?: number;
    skip?: number;
    limit?: number;
  } = {}
) => {
  const query = new URLSearchParams();

  if (params.product_id !== undefined) {
    query.append("product_id", params.product_id.toString());
  } else {
    if (params.category_id !== undefined) {
      query.append("category_id", params.category_id.toString());
    }
    if (params.skip !== undefined) {
      query.append("skip", params.skip.toString());
    }
    if (params.limit !== undefined) {
      query.append("limit", params.limit.toString());
    }
  }

  const url = `/products/?${query.toString()}`;
  return await fetchWithAuth(url, {
    method: "GET",
  });
};

// ✅ Get total product count (optionally with category filter)
export const getTotalProducts = async (category_id?: number) => {
  const query = new URLSearchParams();

  if (category_id) query.append("category_id", category_id.toString());

  const url = `/products/total?${query.toString()}`;
  const response = await fetchWithAuth(url, {
    method: "GET",
  });
  return response.total;
};

// ✅ Add a new product
export const createProduct = async (productData: object) => {
  return await fetchWithAuth(`/products/create`, {
    method: "POST",
    body: JSON.stringify(productData),
  });
};

// ✅ Update an existing product
export const updateProduct = async (productId: number, productData: object) => {
  return await fetchWithAuth(`/products/edit/${productId}`, {
    method: "POST",
    body: JSON.stringify(productData),
  });
};

// ✅ Delete a product
export const deleteProduct = async (productId: number) => {
  return await fetchWithAuth(`/products/delete/${productId}`, {
    method: "POST",
  });
};
export const generateDescription = async (descriptionData: object) => {
  return await fetchWithAuth(`/products/description/generate`, {
    method: "POST",
    body: JSON.stringify(descriptionData),
    headers: {
      "x-api-key": X_API_KEY,
    },
  });
};
