// components/ChangePassword.tsx
import React, { useState } from "react";
import styled from "styled-components";
import { useSelector } from "react-redux";
import { RootState } from "../store";
import { changePasswordApi } from "../config/authApi";
import { Alert, CircularProgress } from "@mui/material";
import useNavigateWithScroll from "../utils/useNavigateWithScroll";
import { Visibility, VisibilityOff } from "@mui/icons-material";

// Styled Components for the Change Password Form
const FormContainer = styled.div`
  display: flex;
  flex-direction: column;
  max-width: 400px;
  margin: auto;
  padding: 20px;
  background-color: ${({ theme }) => theme.background};
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
`;

const InputWrapper = styled.div`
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

const IconWrapper = styled.div`
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  cursor: pointer;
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

const ChangePassword: React.FC = () => {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false); // Loading state
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const accessToken = useSelector((state: RootState) => state.auth.accessToken);
  const navigate =  useNavigateWithScroll(); // Use navigate hook for redirect

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Reset previous errors
    setError(null);
    setSuccessMessage(null);

    // Basic validation for password fields
    if (!oldPassword || !newPassword || !confirmPassword) {
      setError("Please fill out all fields.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    // Password strength validation (uppercase, number, special character, etc.)
    const passwordStrengthRegex =
      /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/;
    if (!passwordStrengthRegex.test(newPassword)) {
      setError(
        "Password must be at least 8 characters long, contain an uppercase letter, a number, and a special character."
      );
      return;
    }

    setLoading(true); // Set loading to true when starting API call

    try {
      // Call the change password API
      if (accessToken) {
        const response = await changePasswordApi(oldPassword, newPassword);
        setSuccessMessage(
          response?.message || "Password changed successfully. Redirecting..."
        );
        setLoading(false); // Stop loading after API call is successful
        navigate("/profile/info"); // Redirect to profile/info after success
      }
    } catch (err: any) {
      setError(err?.message || "Password changed successfully.");
      setLoading(false);
    }
  };

  return (
    <>
      <FormContainer>
        <h2>Change Password</h2>
        <form onSubmit={handleSubmit}>
          <InputWrapper>
            <Input
              type={showOldPassword ? "text" : "password"}
              placeholder="Old Password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
            />
            <IconWrapper onClick={() => setShowOldPassword(!showOldPassword)}>
              {showOldPassword ? <VisibilityOff /> : <Visibility />}
            </IconWrapper>
          </InputWrapper>

          <InputWrapper>
            <Input
              type={showNewPassword ? "text" : "password"}
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <IconWrapper onClick={() => setShowNewPassword(!showNewPassword)}>
              {showNewPassword ? <VisibilityOff /> : <Visibility />}
            </IconWrapper>
          </InputWrapper>

          <InputWrapper>
            <Input
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm New Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <IconWrapper
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
            </IconWrapper>
          </InputWrapper>

          {error && (
            <Alert severity="error" sx={{ marginBottom: 2 }}>
              {error}
            </Alert>
          )}
          {successMessage && (
            <Alert severity="success" sx={{ marginBottom: 2 }}>
              {successMessage}
            </Alert>
          )}

          <Button type="submit" disabled={loading}>
            {loading ? (
              <CircularProgress size={24} color="secondary" />
            ) : (
              "Change Password"
            )}
          </Button>
        </form>
      </FormContainer>
    </>
  );
};

export default ChangePassword;
