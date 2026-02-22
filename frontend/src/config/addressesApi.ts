// addressesApi.ts
import { fetchWithAuth } from "./fetchWithAuth"; // Assuming you have a fetchWithAuth function that handles authorization

// Fetch all addresses
export const getAddresses = async () => {
  return await fetchWithAuth("/addresses/get", {
    method: "GET",
  });
};
export const getAddressById = async (addressId: number) => {
  return await fetchWithAuth(`/addresses/${addressId}`, {
    method: "GET",
  });
};
export const getDefaultAddress = async () => {
  return await fetchWithAuth("/addresses/default", {
    method: "GET",
  });
};
// Create a new address
export const createAddress = async (addressData: object) => {
  return await await fetchWithAuth(`/addresses/create`, {
    method: "POST",
    body: JSON.stringify(addressData),
  });
};

// Edit an existing address
export const editAddress = async (addressId: number, addressData: object) => {
  return await fetchWithAuth(`/addresses/edit/${addressId}`, {
    method: "POST",
    body: JSON.stringify(addressData),
  });
};

// Delete an address
export const deleteAddress = async (addressId: number) => {
  return await fetchWithAuth(`/addresses/delete/${addressId}`, {
    method: "POST",
  });
};

// Set an address as default
export const setDefaultAddress = async (addressId: number) => {
  return await fetchWithAuth(`/addresses/set-default/${addressId}`, {
    method: "POST",
  });
};
