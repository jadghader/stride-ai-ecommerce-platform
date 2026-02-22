import React, { useState } from "react";
import styled, { keyframes } from "styled-components";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { Snackbar, Alert, CircularProgress } from "@mui/material";
import { Link } from "react-router-dom";
import zxcvbn from "zxcvbn"; // Password strength checker
import { useDispatch } from "react-redux";
import { setTokens } from "../store/authSlice";
import { registerApi } from "../config/authApi";
import useNavigateWithScroll from "../utils/useNavigateWithScroll";

// Animations
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
`;

// Styled Components
const Container = styled.div`
  max-width: 500px;
  margin: 40px auto;
  background: ${({ theme }) => theme.background};
  padding: 40px;
  border-radius: 20px;
  box-shadow: 0 15px 30px rgba(0, 0, 0, 0.12);
  animation: ${fadeIn} 0.5s ease;
  transition: all 0.3s ease;

  @media (max-width: 768px) {
    padding: 30px 25px;
    width: 90%;
    margin: 20px auto;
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

const FormRow = styled.div`
  display: flex;
  gap: 15px;
  margin-bottom: 0;

  @media (max-width: 600px) {
    flex-direction: column;
    gap: 0;
  }
`;

const FormGroup = styled.div`
  margin-bottom: 20px;
  flex: 1;
`;

const Label = styled.label`
  font-weight: 600;
  color: ${({ theme }) => theme.text};
  text-align: left;
  display: block;
  margin-bottom: 8px;
  font-size: 0.9rem;
`;

const Input = styled.input`
  width: 100%;
  padding: 14px 16px;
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

const PasswordWrapper = styled.div`
  position: relative;
`;

const ToggleEye = styled.span`
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  cursor: pointer;
  color: ${({ theme }) => theme.textSecondary};
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 5px;
  border-radius: 50%;
  transition: background 0.2s ease;

  &:hover {
    background: ${({ theme }) => `${theme.border}40`};
  }
`;

const ErrorMessage = styled.div`
  color: ${({ theme }) => theme.errorBackground || "red"};
  font-size: 0.85rem;
  margin-top: 6px;
  padding-left: 2px;
  transition: all 0.2s ease;
`;

const PasswordStrengthMeter = styled.div`
  width: 100%;
  height: 5px;
  border-radius: 5px;
  margin-top: 8px;
  margin-bottom: 5px;
  background-color: #e0e0e0;
  overflow: hidden;
`;

const StrengthIndicator = styled.div<{ strength: number }>`
  width: ${({ strength }) => strength}%;
  height: 100%;
  background-color: ${({ strength }) => {
    if (strength <= 25) return "#ff4d4f"; // red
    if (strength <= 50) return "#faad14"; // yellow
    if (strength <= 75) return "#52c41a"; // light green
    return "#237804"; // dark green
  }};
  border-radius: 5px;
  transition: all 0.3s ease;
`;

const StrengthText = styled.div<{ strength: number }>`
  font-size: 0.8rem;
  text-align: left;
  margin-top: 2px;
  color: ${({ strength, theme }) => {
    if (strength <= 25) return theme.errorBackground || "#ff4d4f";
    if (strength <= 50) return "#d48806";
    return theme.successBackground || "#237804";
  }};
`;

const Button = styled.button`
  width: 100%;
  padding: 14px 16px;
  background: ${({ theme }) => theme.primary};
  color: white;
  border: none;
  border-radius: 12px;
  margin-top: 15px;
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

const Divider = styled.div`
  display: flex;
  align-items: center;
  margin: 25px 0;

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

const LoginLink = styled.div`
  margin-top: 15px;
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

const PasswordRequirements = styled.ul`
  list-style: none;
  padding-left: 5px;
  margin-top: 10px;
  margin-bottom: 0;

  li {
    font-size: 0.8rem;
    color: ${({ theme }) => theme.textSecondary};
    margin-bottom: 3px;
    display: flex;
    align-items: center;

    &:before {
      content: "•";
      margin-right: 5px;
    }

    &.met {
      color: ${({ theme }) => theme.successBackground || "#52c41a"};
    }
  }
`;

const getStrengthLabel = (score: number) => {
  const strengthLabels = ["Very Weak", "Weak", "Fair", "Good", "Strong"];
  return strengthLabels[score] || "Weak";
};

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">(
    "success"
  );
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [passwordScore, setPasswordScore] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigateWithScroll();

  // Password requirements check
  const hasUpperCase = /[A-Z]/.test(formData.password);
  const hasNumber = /[0-9]/.test(formData.password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(formData.password);
  const hasMinLength = formData.password.length >= 8;

  // Handle input change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    // Clear any field-specific errors when user types
    if (name === "email") setEmailError("");
    if (name === "phone") setPhoneError("");

    // Check password strength on change
    if (name === "password") {
      const result = zxcvbn(value);
      setPasswordScore(result.score);
      setPasswordStrength(result.score * 25); // Strength score is from 0-4, so we multiply by 25

      // Check if the password meets the requirements
      if (
        value &&
        (!hasUpperCase || !hasNumber || !hasSpecialChar || !hasMinLength)
      ) {
        setPasswordError("Please meet all password requirements below");
      } else {
        setPasswordError("");
      }
    }

    // Check if passwords match for confirmation field
    if (name === "confirmPassword") {
      if (value && value !== formData.password) {
        setPasswordError("Passwords do not match");
      } else {
        setPasswordError("");
      }
    }
  };

  // Toggle password visibility
  const handlePasswordToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowPassword(!showPassword);
  };

  const handleConfirmPasswordToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowConfirmPassword(!showConfirmPassword);
  };

  // Validate email and phone number
  const validateEmail = (email: string) => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const isValid = emailRegex.test(email);
    if (!isValid) {
      setEmailError("Please enter a valid email address");
    } else {
      setEmailError("");
    }
    return isValid;
  };

  const validatePhone = (phone: string) => {
    if (!phone) return true; // Phone is optional

    const phoneRegex = /^\+?[1-9]\d{1,14}$/; // International phone number validation
    const isValid = phoneRegex.test(phone);
    if (!isValid) {
      setPhoneError("Please enter a valid phone number");
    } else {
      setPhoneError("");
    }
    return isValid;
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate all fields
    const isEmailValid = validateEmail(formData.email);
    const isPhoneValid = validatePhone(formData.phone);
    const isPasswordMatch = formData.password === formData.confirmPassword;
    const isPasswordValid =
      hasUpperCase && hasNumber && hasSpecialChar && hasMinLength;

    if (
      !isEmailValid ||
      !isPhoneValid ||
      !isPasswordValid ||
      !isPasswordMatch
    ) {
      if (!isPasswordMatch) {
        setPasswordError("Passwords do not match");
      } else if (!isPasswordValid) {
        setPasswordError("Please meet all password requirements");
      }

      setSnackbarMessage("Please correct the errors in the form");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
      return;
    }

    setIsLoading(true);

    try {
      const data = await registerApi(
        formData.email,
        formData.password,
        formData.firstName,
        formData.lastName,
        formData.phone
      );

      setSnackbarMessage(
        "Registration successful! Redirecting to your account..."
      );
      setSnackbarSeverity("success");
      setSnackbarOpen(true);

      dispatch(
        setTokens({
          accessToken: data.access_token,
          refreshToken: data.refresh_token,
        })
      );

      setTimeout(() => {
        navigate("/verification-email");
      }, 1000);
    } catch (error: any) {
      setSnackbarMessage(
        error?.message || "Registration failed. Please try again."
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
      <Header>Create Account</Header>
      <Subheader>Join us to get access to all features</Subheader>

      <form onSubmit={handleSubmit}>
        <FormRow>
          <FormGroup>
            <Label htmlFor="firstName">First Name</Label>
            <Input
              id="firstName"
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              placeholder="John"
              required
            />
          </FormGroup>

          <FormGroup>
            <Label htmlFor="lastName">Last Name</Label>
            <Input
              id="lastName"
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              placeholder="Doe"
              required
            />
          </FormGroup>
        </FormRow>

        <FormGroup>
          <Label htmlFor="email">Email Address</Label>
          <Input
            id="email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            onBlur={() => validateEmail(formData.email)}
            placeholder="name@example.com"
            required
          />
          {emailError && <ErrorMessage>{emailError}</ErrorMessage>}
        </FormGroup>

        <FormGroup>
          <Label htmlFor="phone">Phone Number (optional)</Label>
          <Input
            id="phone"
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            onBlur={() => validatePhone(formData.phone)}
            placeholder="+1234567890"
          />
          {phoneError && <ErrorMessage>{phoneError}</ErrorMessage>}
        </FormGroup>

        <FormGroup>
          <Label htmlFor="password">Password</Label>
          <PasswordWrapper>
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Create a strong password"
              required
            />
            <ToggleEye onClick={handlePasswordToggle}>
              {showPassword ? (
                <VisibilityOff fontSize="small" />
              ) : (
                <Visibility fontSize="small" />
              )}
            </ToggleEye>
          </PasswordWrapper>

          {/* Password Strength Meter */}
          {formData.password && (
            <>
              <PasswordStrengthMeter>
                <StrengthIndicator strength={passwordStrength} />
              </PasswordStrengthMeter>
              <StrengthText strength={passwordStrength}>
                Strength: {getStrengthLabel(passwordScore)}
              </StrengthText>

              <PasswordRequirements>
                <li className={hasMinLength ? "met" : ""}>
                  At least 8 characters
                </li>
                <li className={hasUpperCase ? "met" : ""}>
                  At least one uppercase letter (A-Z)
                </li>
                <li className={hasNumber ? "met" : ""}>
                  At least one number (0-9)
                </li>
                <li className={hasSpecialChar ? "met" : ""}>
                  At least one special character (!@#$%^&*)
                </li>
              </PasswordRequirements>
            </>
          )}
        </FormGroup>

        <FormGroup>
          <Label htmlFor="confirmPassword">Confirm Password</Label>
          <PasswordWrapper>
            <Input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Re-enter your password"
              required
            />
            <ToggleEye onClick={handleConfirmPasswordToggle}>
              {showConfirmPassword ? (
                <VisibilityOff fontSize="small" />
              ) : (
                <Visibility fontSize="small" />
              )}
            </ToggleEye>
          </PasswordWrapper>
          {passwordError && <ErrorMessage>{passwordError}</ErrorMessage>}
        </FormGroup>

        <Button type="submit" disabled={isLoading}>
          {isLoading ? (
            <CircularProgress size={24} color="inherit" />
          ) : (
            "Create Account"
          )}
        </Button>
      </form>

      <Divider>
        <span>OR</span>
      </Divider>

      <LoginLink>
        Already have an account?
        <Link to="/login">Log in</Link>
      </LoginLink>

      {/* Snackbar for success/error */}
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

export default Register;
