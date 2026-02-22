// categoriesApi.ts
import { fetchWithAuth } from "./fetchWithAuth"; // Assuming you have a fetchWithAuth function that handles authorization

// Fetch all addresses
export const getCategories = async () => {
  return await fetchWithAuth("/category/", {
    method: "GET",
  });
};

// Create a new address
export const createCategories = async (categoriesData: object) => {
  return await await fetchWithAuth(`/category/create`, {
    method: "POST",
    body: JSON.stringify(categoriesData),
  });
};

// Edit an existing address
export const updateCategories = async (
  categorieId: number,
  categoriesData: object
) => {
  return await fetchWithAuth(`/category/edit/${categorieId}`, {
    method: "POST",
    body: JSON.stringify(categoriesData),
  });
};

// Delete an address
export const deleteCategories = async (categorieId: number) => {
  return await fetchWithAuth(`/category/delete/${categorieId}`, {
    method: "POST",
  });
};
