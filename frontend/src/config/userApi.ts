import { fetchWithAuth } from "./fetchWithAuth";

export const getUserApi = async () => {
  return await fetchWithAuth("/users/get", {
    method: "GET",
  });
};

export const updateUserApi = async (userData: {
  first_name: string;
  last_name: string;
  phone: string;
}) => {
  return await fetchWithAuth("/users/edit", {
    method: "POST",
    body: JSON.stringify(userData),
  });
};

export const deleteUserApi = async () => {
  return await fetchWithAuth("/users/delete", {
    method: "POST",
  });
};
