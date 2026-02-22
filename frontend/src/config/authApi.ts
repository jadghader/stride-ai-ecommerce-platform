import { API_URL } from "./apiConfig";
import { fetchWithAuth } from "./fetchWithAuth";

export const loginApi = async (email: string, password: string) => {
  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Login failed");
    }

    return data;
  } catch (error) {
    console.error("Error during login:", error);
    throw error;
  }
};
export const registerApi = async (
  email: string,
  password: string,
  firstName: string,
  lastName: string,
  phone: string
) => {
  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password,
        first_name: firstName,
        last_name: lastName,
        phone,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Registration failed");
    }

    return data;
  } catch (error) {
    console.error("Error during registration:", error);
    throw error;
  }
};

export const forgotPasswordApi = async (email: string) => {
  try {
    const response = await fetch(`${API_URL}/auth/password/reset`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to send password reset email");
    }

    return data;
  } catch (error) {
    console.error("Error during password reset:", error);
    throw error;
  }
};

export const resetPasswordApi = async (token: string, newPassword: string) => {
  try {
    const response = await fetch(`${API_URL}/auth/password/reset/${token}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ new_password: newPassword }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Password reset failed");
    }

    return data;
  } catch (error) {
    console.error("Error during password reset:", error);
    throw error;
  }
};

export const verifyEmailApi = async (token: string) => {
  try {
    const response = await fetch(`${API_URL}/auth/email/verify/${token}`, {
      method: "GET",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Email verification failed");
    }

    return data;
  } catch (error) {
    console.error("Error during email verification:", error);
    throw error;
  }
};

// Change Password (secured)
export const changePasswordApi = async (
  old_password: string,
  new_password: string
) => {
  return await fetchWithAuth(`${API_URL}/auth/password/change`, {
    method: "POST",
    body: JSON.stringify({ old_password, new_password }),
    headers: {
      "Content-Type": "application/json",
    },
  });
};
