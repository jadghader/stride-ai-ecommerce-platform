import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { jwtDecode } from "jwt-decode";
interface DecodedToken {
  sub: string; // user_id (sub)
  email: string; // user email
  role: string; // user role
  is_verified: boolean; // email verification status
}
// Define the initial state for authentication
interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  role: string | null; // Add the role to the state
}

const initialState: AuthState = {
  accessToken: null,
  refreshToken: null,
  role: null, // Initialize the role as null
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setTokens: (
      state,
      action: PayloadAction<{ accessToken: string; refreshToken: string }>
    ) => {
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;

      // Decode the JWT token to get the role
      const decodedToken = jwtDecode<DecodedToken>(action.payload.accessToken);
      state.role = decodedToken?.role || null; // Assuming the role is stored in the token
    },
    clearTokens: (state) => {
      state.accessToken = null;
      state.refreshToken = null;
      state.role = null; // Clear the role when logging out
    },
  },
});

export const { setTokens, clearTokens } = authSlice.actions;
export default authSlice.reducer;
