import React, { useState } from "react";
import styled, { keyframes } from "styled-components";
import { Link, useNavigate } from "react-router-dom";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { Snackbar, Alert, CircularProgress } from "@mui/material";
import { useDispatch } from "react-redux";
import { setTokens } from "../store/authSlice";
import { loginApi } from "../config/authApi";
import useNavigateWithScroll from "../utils/useNavigateWithScroll";

// Animations
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
`;

// Styled Components with enhanced design
const Container = styled.div`
  max-width: 450px;
  margin: 60px auto;
  background: ${({ theme }) => theme.background};
  padding: 40px;
  border-radius: 20px;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.15);
  animation: ${fadeIn} 0.5s ease;
  transition: all 0.3s ease;

  @media (max-width: 768px) {
    margin: 30px auto;
    padding: 30px 25px;
    width: 90%;
  }
`;

const Logo = styled.div`
  margin-bottom: 30px;
  font-size: 28px;
  font-weight: 700;
  color: ${({ theme }) => theme.primary};
`;

const Header = styled.h2`
  font-weight: 700;
  margin-bottom: 10px;
  color: ${({ theme }) => theme.text};
  text-align: center;
  font-size: 1.8rem;
`;

const Subheader = styled.p`
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 30px;
  text-align: center;
  font-size: 0.95rem;
`;

const FormGroup = styled.div`
  margin-bottom: 20px;
`;

const Label = styled.label`
  font-weight: 600;
  color: ${({ theme }) => theme.text};
  text-align: left;
  display: block;
  margin-bottom: 8px;
  font-size: 0.95rem;
`;

const InputWrapper = styled.div`
  position: relative;
  width: 100%;
  transition: all 0.2s ease;

  &:focus-within {
    transform: translateY(-2px);
  }
`;

const Input = styled.input`
  width: 100%;
  padding: 16px;
  padding-right: 45px;
  margin: 0;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 12px;
  background: ${({ theme }) => theme.inputBackground};
  color: ${({ theme }) => theme.text};
  font-size: 1rem;
  transition: all 0.2s ease-in-out;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.primary};
    box-shadow: 0 0 0 3px ${({ theme }) => `${theme.primary}20`};
  }

  &::placeholder {
    color: ${({ theme }) => theme.textSecondary};
  }
`;

const PasswordToggleButton = styled.button`
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  cursor: pointer;
  color: ${({ theme }) => theme.textSecondary};
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px;
  border-radius: 50%;
  transition: background 0.2s ease;

  &:hover {
    background: ${({ theme }) => `${theme.border}40`};
  }

  &:focus {
    outline: none;
  }
`;

const ErrorMessage = styled.div`
  color: ${({ theme }) => theme.errorBackground};
  font-size: 0.85rem;
  margin-top: 6px;
  padding-left: 2px;
  transition: all 0.2s ease;
`;

const Button = styled.button`
  width: 100%;
  padding: 16px;
  background: ${({ theme }) => theme.primary};
  color: white;
  border: none;
  border-radius: 12px;
  margin-top: 10px;
  cursor: pointer;
  font-weight: 600;
  font-size: 16px;
  transition: all 0.2s ease;
  display: flex;
  justify-content: center;
  align-items: center;
  box-shadow: 0 4px 10px ${({ theme }) => `${theme.primary}40`};

  &:hover {
    background-color: ${({ theme }) => theme.buttonHoverPrimary};
    transform: translateY(-2px);
    box-shadow: 0 6px 15px ${({ theme }) => `${theme.primary}40`};
  }

  &:active {
    transform: translateY(0);
    box-shadow: 0 2px 5px ${({ theme }) => `${theme.primary}40`};
  }

  &:disabled {
    background-color: ${({ theme }) => `${theme.primary}80`};
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
`;

const ForgotPasswordLink = styled.div`
  text-align: right;
  margin: 15px 0 25px;

  a {
    color: ${({ theme }) => theme.textSecondary};
    text-decoration: none;
    font-size: 0.9rem;
    transition: color 0.2s ease;

    &:hover {
      color: ${({ theme }) => theme.primary};
    }
  }
`;

const Divider = styled.div`
  display: flex;
  align-items: center;
  margin: 30px 0;

  &:before,
  &:after {
    content: "";
    flex: 1;
    height: 1px;
    background: ${({ theme }) => theme.border};
  }

  span {
    padding: 0 15px;
    color: ${({ theme }) => theme.textSecondary};
    font-size: 0.9rem;
  }
`;

const RegisterLink = styled.div`
  margin-top: 10px;
  font-size: 0.95rem;
  color: ${({ theme }) => theme.textSecondary};
  text-align: center;

  a {
    color: ${({ theme }) => theme.primary};
    text-decoration: none;
    font-weight: 600;
    margin-left: 5px;
    transition: all 0.2s ease;

    &:hover {
      text-decoration: underline;
    }
  }
`;

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">(
    "success"
  );
  const [isLoading, setIsLoading] = useState(false);

  const dispatch = useDispatch();
  const navigate =  useNavigateWithScroll();

  // Email validation regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const validateEmail = (email: string) => {
    if (!emailRegex.test(email)) {
      setEmailError("Please enter a valid email address");
      return false;
    }
    setEmailError("");
    return true;
  };

  const handlePasswordToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowPassword(!showPassword);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form
    if (!validateEmail(email)) return;
    if (!password) return;

    setIsLoading(true);

    try {
      const data = await loginApi(email, password);

      dispatch(
        setTokens({
          accessToken: data.access_token,
          refreshToken: data.refresh_token,
        })
      );

      setSnackbarMessage("Login successful! Redirecting...");
      setSnackbarSeverity("success");
      setSnackbarOpen(true);

      setTimeout(() => {
        navigate("/");
      }, 1000);
    } catch (error: any) {
      console.error("Login failed:", error);
      setSnackbarMessage(
        error?.message || "Invalid email or password. Please try again."
      );
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbarOpen(false);
  };

  return (
    <Container>
      <Logo>Stride</Logo>
      <Header>Welcome Back</Header>
      <Subheader>Enter your credentials to access your account</Subheader>

      <form onSubmit={handleLogin}>
        <FormGroup>
          <Label htmlFor="email">Email Address</Label>
          <InputWrapper>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailError) validateEmail(e.target.value);
              }}
              placeholder="name@example.com"
              required
              autoComplete="email"
              onBlur={() => validateEmail(email)}
            />
          </InputWrapper>
          {emailError && <ErrorMessage>{emailError}</ErrorMessage>}
        </FormGroup>

        <FormGroup>
          <Label htmlFor="password">Password</Label>
          <InputWrapper>
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              autoComplete="current-password"
            />
            <PasswordToggleButton
              type="button"
              onClick={handlePasswordToggle}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <VisibilityOff fontSize="small" />
              ) : (
                <Visibility fontSize="small" />
              )}
            </PasswordToggleButton>
          </InputWrapper>
        </FormGroup>

        <ForgotPasswordLink>
          <Link to="/forgot-password">Forgot your password?</Link>
        </ForgotPasswordLink>

        <Button type="submit" disabled={isLoading}>
          {isLoading ? (
            <CircularProgress size={24} color="inherit" />
          ) : (
            "Sign In"
          )}
        </Button>
      </form>

      <Divider>
        <span>OR</span>
      </Divider>

      <RegisterLink>
        Don't have an account?
        <Link to="/register">Sign up</Link>
      </RegisterLink>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbarSeverity}
          sx={{ width: "100%" }}
          variant="filled"
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default Login;
