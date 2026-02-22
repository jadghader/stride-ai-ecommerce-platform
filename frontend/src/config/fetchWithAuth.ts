import { RootState, store } from "../store";
import { setTokens } from "../store/authSlice";
import { API_URL } from "./apiConfig";
const refreshToken = async (refreshToken: string) => {
  const res = await fetch(`${API_URL}/auth/refresh`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to refresh token");
  }

  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
  };
};

// Wrapper to handle token refresh and retry
export const fetchWithAuth = async (
  endpoint: string,
  options: RequestInit = {},
  retry = true,
  
): Promise<any> => {
  const state = store.getState() as RootState;
  const { accessToken, refreshToken: storedRefreshToken } = state.auth;

  const headers: HeadersInit = {
    ...options.headers,
    Authorization: accessToken || "",
    "Content-Type": "application/json",
  };

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (response.status === 401 && retry && storedRefreshToken) {
      const newTokens = await refreshToken(storedRefreshToken);

      store.dispatch(setTokens(newTokens));

      const retryHeaders = {
        ...headers,
        Authorization: newTokens.accessToken,
      };

      // Retry original request with new token
      const retryRes = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: retryHeaders,
      });

      const retryData = await retryRes.json();
      if (!retryRes.ok) {
        throw new Error(
          retryData.message || "Request failed after token refresh"
        );
      }

      return retryData;
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Request failed");
    }

    return data;
  } catch (err) {
    console.error("API error:", err);
    throw err;
  }
};
