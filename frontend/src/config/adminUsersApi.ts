import { fetchWithAuth } from "./fetchWithAuth";

export const getAllUsersApi = async () => {
  return await fetchWithAuth("/admin/users/", {
    method: "GET",
  });
};
// 🔹 Admin Users

export const getAllAdminUsersApi = async () => {
  return await fetchWithAuth("/admin/users/admin", {
    method: "GET",
  });
};

export const createAdminUserApi = async (adminData: {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone: string;
}) => {
  return await fetchWithAuth("/admin/users/create", {
    method: "POST",
    body: JSON.stringify(adminData),
  });
};

export const updateAdminUserApi = async (
  userId: number,
  updateData: {
    first_name?: string;
    last_name?: string;
    phone?: string;
    email?: string;
    role?: string;
  }
) => {
  return await fetchWithAuth(`/admin/users/edit/${userId}`, {
    method: "POST",
    body: JSON.stringify(updateData),
  });
};

export const deleteAdminUserApi = async (userId: number) => {
  return await fetchWithAuth(`/admin/users/delete/${userId}`, {
    method: "POST",
  });
};

// 🔹 Customer Users

export const getAllCustomersApi = async () => {
  return await fetchWithAuth("/admin/users/customers", {
    method: "GET",
  });
};

export const createCustomerUserApi = async (customerData: {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone: string;
}) => {
  return await fetchWithAuth("/admin/users/create/customer", {
    method: "POST",
    body: JSON.stringify(customerData),
  });
};

export const updateCustomerUserApi = async (
  userId: number,
  updateData: {
    first_name?: string;
    last_name?: string;
    phone?: string;
    email?: string;
  }
) => {
  return await fetchWithAuth(`/admin/users/customer/edit/${userId}`, {
    method: "POST",
    body: JSON.stringify(updateData),
  });
};

export const deleteCustomerUserApi = async (userId: number) => {
  return await fetchWithAuth(`/admin/users/customer/delete/${userId}`, {
    method: "POST",
  });
};

// 🔹 Shared (Admin or Customer) — Search

export const searchUsersApi = async (query: {
  user_id?: number;
  email?: string;
  phone?: string;
  is_verified?: boolean;
}) => {
  const params = new URLSearchParams();
  if (query.user_id !== undefined)
    params.append("user_id", String(query.user_id));
  if (query.email) params.append("email", query.email);
  if (query.phone) params.append("phone", query.phone);
  if (query.is_verified !== undefined)
    params.append("is_verified", String(query.is_verified));

  return await fetchWithAuth(`/admin/users/search?${params.toString()}`, {
    method: "GET",
  });
};
