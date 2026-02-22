import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import styled from "styled-components";
import Snackbar from "@mui/material/Snackbar";

import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import CircularProgress from "@mui/material/CircularProgress";
import Alert from "@mui/material/Alert";
import { resetPasswordApi } from "../config/authApi";
import useNavigateWithScroll from "../utils/useNavigateWithScroll";

// Styled components
const Container = styled.div`
  max-width: 400px;
  margin: 100px auto;
  padding: 30px;
  background-color: ${({ theme }) => theme.background};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 12px;
`;

const Title = styled.h2`
  font-weight: 600;
  margin-bottom: 5px;
  color: ${({ theme }) => theme.text};
  text-align: center;
`;

const InputContainer = styled.div`
  position: relative;
  width: 100%;
`;

const Input = styled.input`
  width: 100%;
  padding: 14px;
  padding-right: 40px; // Make space for the eye icon
  margin: 12px 0;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 8px;
  background: ${({ theme }) => theme.inputBackground};
  color: ${({ theme }) => theme.text};
  font-size: 1rem;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.primary};
  }
`;

const Button = styled.button`
  width: 100%;
  padding: 14px;
  background: ${({ theme }) => theme.primary};
  color: white;
  border: none;
  border-radius: 8px;
  margin-top: 10px;
  cursor: pointer;
  font-weight: 600;
  font-size: 16px;
  transition: background-color 0.3s ease;

  &:hover {
    background-color: ${({ theme }) => theme.buttonHoverPrimary};
  }
`;

const PasswordToggleButton = styled.button`
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  cursor: pointer;
  color: ${({ theme }) => theme.text};
  font-size: 1.2rem;

  &:focus {
    outline: none;
  }
`;
const ResetPassword: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigateWithScroll();
  const [newPassword, setNewPassword] = useState("");
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">(
    "success"
  );
  const [loading, setLoading] = useState(false); // Loading state for the button
  const [showPassword, setShowPassword] = useState(false); // Toggle password visibility
  const handlePasswordToggle = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent form submission
    e.stopPropagation(); // Prevent click from bubbling up
    setShowPassword(!showPassword);
  };
  const handleCloseSnackbar = () => {
    setSnackbarOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!token) {
      setSnackbarMessage("Invalid or missing token.");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
      return;
    }

    try {
      setLoading(true);
      await resetPasswordApi(token, newPassword);
      setSnackbarMessage(
        "Password reset successfully. Redirecting to login..."
      );
      setSnackbarSeverity("success");
      setSnackbarOpen(true);

      setTimeout(() => navigate("/login"), 1000);
    } catch (err: any) {
      setSnackbarMessage(err.message || "Failed to reset password.");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <Title>Reset Your Password</Title>
      <form onSubmit={handleSubmit}>
        <InputContainer>
          <Input
            type={showPassword ? "text" : "password"}
            placeholder="Enter new password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <PasswordToggleButton onClick={handlePasswordToggle}>
            {showPassword ? <VisibilityOff /> : <Visibility />}
          </PasswordToggleButton>
        </InputContainer>
        <Button type="submit" disabled={loading}>
          {loading ? (
            <CircularProgress size={24} color="inherit" />
          ) : (
            "Reset Password"
          )}
        </Button>
      </form>

      {/* Snackbar for success or error messages */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbarSeverity}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default ResetPassword;
