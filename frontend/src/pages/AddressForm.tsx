import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useParams } from "react-router-dom";
import { Snackbar, CircularProgress } from "@mui/material";
import MuiAlert from "@mui/material/Alert";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import HomeIcon from "@mui/icons-material/Home";
import ApartmentIcon from "@mui/icons-material/Apartment";
import LocationCityIcon from "@mui/icons-material/LocationCity";
import MarkunreadMailboxIcon from "@mui/icons-material/MarkunreadMailbox";
import CheckBoxOutlineBlankIcon from "@mui/icons-material/CheckBoxOutlineBlank";
import CheckBoxIcon from "@mui/icons-material/CheckBox";
import { Skeleton } from "@mui/material";

import {
  getAddressById,
  createAddress,
  editAddress,
} from "../config/addressesApi";
import useNavigateWithScroll from "../utils/useNavigateWithScroll";

// Define Address type
interface Address {
  address_line1: string;
  city: string;
  state: string;
  postal_code: string;
  isDefault: boolean;
}

interface Errors {
  address_line1?: string;
  city?: string;
  state?: string;
  postal_code?: string;
}

// Animation keyframes
const fadeIn = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;
const PageContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
  ${fadeIn}
  animation: fadeIn 0.8s ease-out;
  @media (max-width: 768px) {
    padding: 16px;
  }
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 32px;
`;

const BackButton = styled.button`
  background: none;
  border: none;
  display: flex;
  align-items: center;
  color: ${({ theme }) => theme.textSecondary};
  font-size: 16px;
  cursor: pointer;
  padding: 8px;
  margin-right: 16px;
  border-radius: 50%;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme.primary};
    color: ${({ theme }) => theme.background};
  }
`;

const Title = styled.h1`
  font-size: 1.75rem;
  font-weight: 700;
  color: ${({ theme }) => theme.text};
  margin: 0;

  @media (max-width: 768px) {
    font-size: 1.5rem;
  }
`;

const FormContainer = styled.div`
  background-color: ${({ theme }) => theme.cardBackground};
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  padding: 32px;
  max-width: 600px;
  margin: 0 auto;

  @media (max-width: 768px) {
    padding: 24px 16px;
  }
`;

const FormHeader = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 24px;
`;

const FormIconWrapper = styled.div`
  background-color: ${({ theme }) => `${theme.primary}`};
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
`;

const FormTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
  margin: 0;
`;

const InputGroup = styled.div`
  margin-bottom: 24px;
`;

const Label = styled.label`
  display: block;
  font-size: 0.9rem;
  font-weight: 500;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 8px;
`;

const InputWrapper = styled.div`
  position: relative;
  display: flex;
  align-items: center;
`;

const InputIcon = styled.div`
  position: absolute;
  left: 16px;
  color: ${({ theme }) => theme.textSecondary};
  display: flex;
  align-items: center;
`;

const Input = styled.input`
  width: 100%;
  padding: 16px;
  padding-left: 48px;
  border: 1px solid ${({ theme }) => theme.inputBorder};
  border-radius: 12px;
  background: ${({ theme }) => theme.inputBackground};
  color: ${({ theme }) => theme.text};
  font-size: 1rem;
  transition: all 0.2s ease;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.primary};
    box-shadow: 0 0 0 3px ${({ theme }) => `${theme.primary}20`};
  }
`;

const CheckboxWrapper = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 32px;
  cursor: pointer;
`;

const CheckboxLabel = styled.label`
  margin-left: 12px;
  font-size: 1rem;
  color: ${({ theme }) => theme.text};
  cursor: pointer;
`;

const ErrorMessage = styled.p`
  color: ${({ theme }) => theme.errorBackground};
  font-size: 0.875rem;
  margin-top: 8px;
  margin-left: 4px;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 16px;
  margin-top: 16px;

  @media (max-width: 480px) {
    flex-direction: column;
  }
`;

const Button = styled.button`
  flex: 1;
  padding: 16px;
  border: none;
  border-radius: 12px;
  font-weight: 600;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  justify-content: center;
  align-items: center;
`;

const PrimaryButton = styled(Button)<{ disabled?: boolean }>`
  background-color: ${({ theme, disabled }) =>
    disabled ? "#a0aec0" : theme.primary};
  color: white;
  cursor: ${({ disabled }) => (disabled ? "not-allowed" : "pointer")};

  &:hover {
    background-color: ${({ theme, disabled }) =>
      disabled ? "#a0aec0" : theme.buttonHoverPrimary};
  }
`;

const SecondaryButton = styled(Button)`
  background-color: ${({ theme }) => theme.buttonSecondary};
  color: ${({ theme }) => theme.text};

  &:hover {
    background-color: ${({ theme }) => theme.buttonHoverSecondary};
  }
`;

const LoadingSpinner = styled(CircularProgress)`
  margin-right: 10px;
  color: white;
`;

const Divider = styled.hr`
  border: 0;
  height: 1px;
  background-color: ${({ theme }) => theme.backgroundSecondary};
  margin: 16px 0 24px;
`;

const AddressForm = () => {
  const [address, setAddress] = useState<Address>({
    address_line1: "",
    city: "",
    state: "",
    postal_code: "",
    isDefault: false,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">(
    "success"
  );

  const { addressId } = useParams();
  const navigate = useNavigateWithScroll();
  const isEditing = !!addressId;

  useEffect(() => {
    if (addressId) {
      const fetchAddress = async () => {
        setFetchingData(true);
        try {
          const selectedAddress = await getAddressById(Number(addressId));

          if (selectedAddress) {
            setAddress({
              address_line1: selectedAddress.address_line1,
              city: selectedAddress.city,
              state: selectedAddress.state,
              postal_code: selectedAddress.postal_code,
              isDefault: selectedAddress.is_default === 1,
            });
          } else {
            showSnackbar("Address not found", "error");
            // navigation can be delayed slightly here if needed
            setTimeout(() => navigate("/profile/addresses"), 500);
          }
        } catch (error) {
          showSnackbar("Error fetching address details", "error");
        } finally {
          setFetchingData(false);
        }
      };

      fetchAddress();
    }
  }, [addressId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setAddress((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error for this field when user types
    if (errors[name as keyof Errors]) {
      setErrors((prev) => ({
        ...prev,
        [name]: undefined,
      }));
    }
  };

  const toggleDefaultAddress = () => {
    setAddress((prev) => ({
      ...prev,
      isDefault: !prev.isDefault,
    }));
  };

  const showSnackbar = (message: string, severity: "success" | "error") => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const validateForm = (): boolean => {
    const newErrors: Errors = {};

    if (!address.address_line1.trim()) {
      newErrors.address_line1 = "Street address is required";
    }

    if (!address.city.trim()) {
      newErrors.city = "City is required";
    }

    if (!address.state.trim()) {
      newErrors.state = "State is required";
    }

    if (!address.postal_code.trim()) {
      newErrors.postal_code = "ZIP code is required";
    } else if (!/^\d{5}(-\d{4})?$/.test(address.postal_code)) {
      newErrors.postal_code = "Please enter a valid ZIP code";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const data = {
        address_line1: address.address_line1,
        city: address.city,
        state: address.state,
        postal_code: address.postal_code,
        country: "LBN", // Hardcoded country code as per API requirement
        is_default: address.isDefault ? 1 : 0,
      };

      if (isEditing) {
        await editAddress(Number(addressId), data);
        showSnackbar("Address updated successfully!", "success");
      } else {
        await createAddress(data);
        showSnackbar("Address added successfully!", "success");
      }

      // Delay navigation slightly to allow user to see the success message
      setTimeout(() => {
        navigate("/profile/addresses");
      }, 1000);
    } catch (error) {
      console.error("Error saving address:", error);
      showSnackbar(
        isEditing ? "Failed to update address" : "Failed to add address",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    navigate("/profile/addresses");
  };

  if (fetchingData) {
    return (
      <PageContainer>
        <Header>
          <BackButton onClick={goBack}>
            <ArrowBackIcon />
          </BackButton>
          <Title>{isEditing ? "Edit Address" : "Add New Address"}</Title>
        </Header>

        <FormContainer>
          <FormHeader>
            <FormIconWrapper>
              <LocationOnIcon style={{ color: "currentColor" }} />
            </FormIconWrapper>
            <Skeleton variant="text" width="60%" height={32} />
          </FormHeader>

          <Divider />

          <Skeleton
            variant="rectangular"
            height={56}
            style={{ marginBottom: 24, borderRadius: 12 }}
          />
          <Skeleton
            variant="rectangular"
            height={56}
            style={{ marginBottom: 24, borderRadius: 12 }}
          />
          <Skeleton
            variant="rectangular"
            height={56}
            style={{ marginBottom: 24, borderRadius: 12 }}
          />
          <Skeleton
            variant="rectangular"
            height={56}
            style={{ marginBottom: 24, borderRadius: 12 }}
          />

          <Skeleton
            variant="text"
            width="50%"
            height={32}
            style={{ marginBottom: 24 }}
          />

          <div style={{ display: "flex", gap: 16 }}>
            <Skeleton
              variant="rectangular"
              height={48}
              width="100%"
              style={{ borderRadius: 12 }}
            />
            <Skeleton
              variant="rectangular"
              height={48}
              width="100%"
              style={{ borderRadius: 12 }}
            />
          </div>
        </FormContainer>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <Header>
        <BackButton onClick={goBack}>
          <ArrowBackIcon />
        </BackButton>
        <Title>{isEditing ? "Edit Address" : "Add New Address"}</Title>
      </Header>

      <FormContainer>
        <FormHeader>
          <FormIconWrapper>
            <LocationOnIcon style={{ color: "currentColor" }} />
          </FormIconWrapper>
          <FormTitle>
            {isEditing ? "Update Your Address" : "Enter Address Details"}
          </FormTitle>
        </FormHeader>

        <Divider />

        <form onSubmit={handleSubmit}>
          <InputGroup>
            <Label htmlFor="address_line1">Street Address</Label>
            <InputWrapper>
              <InputIcon>
                <HomeIcon fontSize="small" />
              </InputIcon>
              <Input
                id="address_line1"
                name="address_line1"
                type="text"
                value={address.address_line1}
                onChange={handleChange}
                placeholder="123 Main Street"
              />
            </InputWrapper>
            {errors.address_line1 && (
              <ErrorMessage>{errors.address_line1}</ErrorMessage>
            )}
          </InputGroup>

          <InputGroup>
            <Label htmlFor="city">City</Label>
            <InputWrapper>
              <InputIcon>
                <LocationCityIcon fontSize="small" />
              </InputIcon>
              <Input
                id="city"
                name="city"
                type="text"
                value={address.city}
                onChange={handleChange}
                placeholder="New York"
              />
            </InputWrapper>
            {errors.city && <ErrorMessage>{errors.city}</ErrorMessage>}
          </InputGroup>

          <InputGroup>
            <Label htmlFor="state">State</Label>
            <InputWrapper>
              <InputIcon>
                <ApartmentIcon fontSize="small" />
              </InputIcon>
              <Input
                id="state"
                name="state"
                type="text"
                value={address.state}
                onChange={handleChange}
                placeholder="NY"
              />
            </InputWrapper>
            {errors.state && <ErrorMessage>{errors.state}</ErrorMessage>}
          </InputGroup>

          <InputGroup>
            <Label htmlFor="postal_code">ZIP Code</Label>
            <InputWrapper>
              <InputIcon>
                <MarkunreadMailboxIcon fontSize="small" />
              </InputIcon>
              <Input
                id="postal_code"
                name="postal_code"
                type="text"
                value={address.postal_code}
                onChange={handleChange}
                placeholder="10001"
              />
            </InputWrapper>
            {errors.postal_code && (
              <ErrorMessage>{errors.postal_code}</ErrorMessage>
            )}
          </InputGroup>

          <CheckboxWrapper onClick={toggleDefaultAddress}>
            {address.isDefault ? (
              <CheckBoxIcon style={{ color: "#3e63dd" }} />
            ) : (
              <CheckBoxOutlineBlankIcon style={{ color: "#a0aec0" }} />
            )}
            <CheckboxLabel>Set as default address</CheckboxLabel>
          </CheckboxWrapper>

          <ButtonGroup>
            <SecondaryButton type="button" onClick={goBack}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" disabled={loading}>
              {loading && <LoadingSpinner size={20} />}
              {loading
                ? isEditing
                  ? "Updating..."
                  : "Adding..."
                : isEditing
                ? "Update Address"
                : "Add Address"}
            </PrimaryButton>
          </ButtonGroup>
        </form>
      </FormContainer>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={5000}
        onClose={() => setSnackbarOpen(false)}
      >
        <MuiAlert
          elevation={6}
          variant="filled"
          onClose={() => setSnackbarOpen(false)}
          severity={snackbarSeverity}
        >
          {snackbarMessage}
        </MuiAlert>
      </Snackbar>
    </PageContainer>
  );
};

export default AddressForm;
