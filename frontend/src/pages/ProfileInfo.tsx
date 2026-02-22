import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import styled from "styled-components";
import { useNavigate, useLocation } from "react-router-dom";
import { persistor, RootState } from "../store";
import { CircularProgress, Skeleton } from "@mui/material";
import { deleteUserApi, getUserApi, updateUserApi } from "../config/userApi";
import { clearTokens } from "../store/authSlice";
import Alert from "@mui/material/Alert";
import useNavigateWithScroll from "../utils/useNavigateWithScroll";

// Card layout for better visual organization
const Card = styled.div`
  background: ${({ theme }) => theme.backgroundSecondary || theme.background};
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  margin-bottom: 24px;
  border: 1px solid ${({ theme }) => theme.border};
`;

const PageTitle = styled.h1`
  color: ${({ theme }) => theme.text};
  margin-bottom: 24px;
  font-size: 28px;
  font-weight: 600;
`;

const SectionTitle = styled.h2`
  color: ${({ theme }) => theme.text};
  margin-bottom: 20px;
  font-size: 20px;
  font-weight: 500;
  border-bottom: 1px solid ${({ theme }) => theme.border};
  padding-bottom: 10px;
`;

const InfoContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
`;

const ButtonGroup = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-top: 24px;

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

const Button = styled.button`
  width: 100%;
  padding: 14px;
  background: ${({ theme }) => theme.primary};
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  font-size: 16px;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  &:hover {
    background-color: ${({ theme }) => theme.buttonHoverPrimary};
    transform: translateY(-2px);
  }

  &:active {
    transform: translateY(0);
  }
`;

const DangerButton = styled(Button)`
  background: ${({ theme }) => theme.errorBackground || "#e53e3e"};

  &:hover {
    background: ${({ theme }) => theme.errorHoverBackground || "#c53030"};
  }
`;

const SecondaryButton = styled(Button)`
  background: ${({ theme }) => theme.buttonSecondary || "#e2e8f0"};
  color: ${({ theme }) => theme.text};

  &:hover {
    background: ${({ theme }) => theme.buttonHoverSecondary || "#cbd5e0"};
  }
`;

const InfoItem = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 24px;
  padding: 12px 0;
  border-bottom: 1px solid
    ${({ theme }) => theme.border || theme.border + "30"};

  &:last-child {
    border-bottom: none;
  }

  @media (max-width: 600px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    padding: 16px 0;
  }
`;

const EditableInput = styled.input`
  width: 100%;
  padding: 12px 16px;
  background-color: ${({ theme }) => theme.inputBackground};
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.border};
  color: ${({ theme }) => theme.text};
  font-size: 16px;
  height: 44px;
  box-sizing: border-box;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.primary};
    box-shadow: 0 0 0 3px ${({ theme }) => theme.primary + "30"};
  }

  &:hover:not(:focus) {
    border-color: ${({ theme }) => theme.borderHover || theme.border};
  }
`;

const InfoLabel = styled.span`
  font-weight: 600;
  color: ${({ theme }) => theme.textDark || theme.text + "99"};
  width: 120px;
  flex-shrink: 0;

  @media (max-width: 600px) {
    width: 100%;
    margin-bottom: 4px;
  }
`;

const InfoValue = styled.span`
  color: ${({ theme }) => theme.text};
  flex-grow: 1;
  font-size: 16px;
`;

// Animation keyframes
const fadeIn = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;
const Wrapper = styled.div`
  width: 100%;
  max-width: 800px;
  margin: 0 auto;
  padding: 24px;
  ${fadeIn}
  animation: fadeIn 0.8s ease-out;
  @media (max-width: 600px) {
    padding: 16px;
  }
`;


const AlertContainer = styled.div`
  position: fixed;
  top: 24px;
  right: 24px;
  z-index: 1100;
  max-width: 400px;
  width: calc(100% - 48px);
  transition: all 0.3s ease;
  animation: slideIn 0.3s ease;

  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @media (max-width: 600px) {
    width: calc(100% - 32px);
    top: 16px;
    right: 16px;
  }
`;

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
`;

const ModalContainer = styled.div`
  background: ${({ theme }) => theme.backgroundSecondary || "#fff"};
  padding: 32px;
  border-radius: 20px;
  max-width: 450px;
  width: 90%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
  animation: fadeIn 0.3s ease;

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: scale(0.9);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }

  @media (max-width: 768px) {
    padding: 24px;
    width: 85%;
  }
`;

const ModalTitle = styled.h3`
  margin-bottom: 16px;
  font-size: 1.5rem;
  color: ${({ theme }) => theme.text};
  text-align: center;
`;

const ModalMessage = styled.p`
  margin-bottom: 24px;
  color: ${({ theme }) => theme.textSecondary || "#666"};
  text-align: center;
  font-size: 15px;
  line-height: 1.5;
`;

const ModalActions = styled.div`
  display: flex;
  gap: 16px;

  @media (max-width: 480px) {
    flex-direction: column;
  }
`;

const FieldHint = styled.span`
  color: ${({ theme }) => theme.textSecondary || "#666"};
  font-size: 12px;
  margin-top: 4px;
  display: block;
`;
const ProfileSkeleton: React.FC = () => (
  <Card>
    <SectionTitle>
      <Skeleton width="40%" height={30} />
    </SectionTitle>

    <InfoContainer>
      {[...Array(5)].map((_, i) => (
        <InfoItem key={i}>
          <InfoLabel>
            <Skeleton width={100} height={24} />
          </InfoLabel>
          <InfoValue>
            <Skeleton width="100%" height={24} />
          </InfoValue>
        </InfoItem>
      ))}
    </InfoContainer>

    <ButtonGroup>
      <Skeleton variant="rectangular" height={44} />
    </ButtonGroup>
  </Card>
);

const ProfileInfo: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigateWithScroll();
  const location = useLocation();
  const accessToken = useSelector((state: RootState) => state.auth.accessToken);
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedUserData, setEditedUserData] = useState<any>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [phoneInvalid, setPhoneInvalid] = useState(false);

  const phoneRegex =
    /^\+(\d{1,4})?[\s-]?\(?\d{1,4}\)?[\s-]?\d{1,4}[\s-]?\d{1,4}$/;

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const phoneValue = e.target.value;
    setEditedUserData({
      ...editedUserData,
      phone: phoneValue,
    });

    // Only show validation error if there's a value and it's invalid
    setPhoneInvalid(phoneValue.length > 0 && !phoneRegex.test(phoneValue));
  };

  const fetchUserData = async () => {
    if (accessToken) {
      try {
        const data = await getUserApi();
        setUserData(data);
        setEditedUserData(data);
        setLoading(false);
      } catch (err: any) {
        setError("Failed to fetch user data.");
        setLoading(false);
      }
    } else {
      setError("No access token found.");
      setLoading(false);
    }
  };

  const handleEditClick = () => {
    setIsEditing(true);
    setEditedUserData({ ...userData });
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditedUserData(userData);
    setPhoneInvalid(false);
  };

  const handleConfirmEdit = async () => {
    if (phoneInvalid) {
      setError("Please correct the phone number before saving");
      return;
    }

    if (accessToken && editedUserData) {
      setLoading(true);
      const { email, first_name, last_name, phone } = editedUserData;
      const updatedData = { email, first_name, last_name, phone };

      try {
        const response = await updateUserApi(updatedData);
        setUserData(response);
        setSuccessMessage("Profile updated successfully!");
        setIsEditing(false);
        setLoading(false);
      } catch (err: any) {
        setError("Failed to update profile.");
        setLoading(false);
      }
    }
  };

  const handleDeleteAccount = async () => {
    setLoading(true);
    if (accessToken) {
      try {
        await deleteUserApi();
        dispatch(clearTokens());
        persistor.purge();
        navigate("/login");
      } catch (err: any) {
        setError("Failed to delete account.");
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    if (successMessage || error) {
      const timer = setTimeout(() => {
        setSuccessMessage(null);
        setError(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, error]);

  useEffect(() => {
    if (accessToken) {
      fetchUserData();
    } else {
      setError("No access token found.");
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    if (location.pathname === "/profile") {
      navigate("/profile/info");
    }
  }, [location, navigate]);

  // Format date for better readability
  const formatDate = (dateString: string) => {
    if (!dateString) return "Not available";
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  return (
    <Wrapper>
      <PageTitle>Your Profile</PageTitle>

      {/* Toast notifications */}
      {(successMessage || error) && (
        <AlertContainer>
          {successMessage && (
            <Alert severity="success" variant="filled" sx={{ marginBottom: 2 }}>
              {successMessage}
            </Alert>
          )}
          {error && (
            <Alert severity="error" variant="filled" sx={{ marginBottom: 2 }}>
              {error}
            </Alert>
          )}
        </AlertContainer>
      )}
      {loading && <ProfileSkeleton />}


      {/* Main content container */}
      {!loading && userData && (
        <>
          <Card>
            <SectionTitle>Personal Information</SectionTitle>
            <InfoContainer>
              <InfoItem>
                <InfoLabel>Email</InfoLabel>
                <InfoValue>{userData?.email}</InfoValue>
              </InfoItem>

              <InfoItem>
                <InfoLabel>First Name</InfoLabel>
                <InfoValue>
                  {isEditing ? (
                    <EditableInput
                      type="text"
                      value={editedUserData?.first_name || ""}
                      onChange={(e) =>
                        setEditedUserData({
                          ...editedUserData,
                          first_name: e.target.value,
                        })
                      }
                      placeholder="Enter your first name"
                    />
                  ) : (
                    userData?.first_name || "Not provided"
                  )}
                </InfoValue>
              </InfoItem>

              <InfoItem>
                <InfoLabel>Last Name</InfoLabel>
                <InfoValue>
                  {isEditing ? (
                    <EditableInput
                      type="text"
                      value={editedUserData?.last_name || ""}
                      onChange={(e) =>
                        setEditedUserData({
                          ...editedUserData,
                          last_name: e.target.value,
                        })
                      }
                      placeholder="Enter your last name"
                    />
                  ) : (
                    userData?.last_name || "Not provided"
                  )}
                </InfoValue>
              </InfoItem>

              <InfoItem>
                <InfoLabel>Phone</InfoLabel>
                <InfoValue>
                  {isEditing ? (
                    <>
                      <EditableInput
                        type="text"
                        value={editedUserData?.phone || ""}
                        onChange={handlePhoneChange}
                        placeholder="e.g. +1 (555) 123-4567"
                        style={{
                          borderColor: phoneInvalid ? "#e53e3e" : undefined,
                        }}
                      />
                      {phoneInvalid && (
                        <FieldHint style={{ color: "#e53e3e" }}>
                          Please enter a valid phone number (e.g. +1 (555)
                          123-4567)
                        </FieldHint>
                      )}
                      {!phoneInvalid && (
                        <FieldHint>
                          Use international format: +[country code] [number]
                        </FieldHint>
                      )}
                    </>
                  ) : (
                    userData?.phone || "Not provided"
                  )}
                </InfoValue>
              </InfoItem>

              <InfoItem>
                <InfoLabel>Last Login</InfoLabel>
                <InfoValue>{formatDate(userData?.last_login)}</InfoValue>
              </InfoItem>
            </InfoContainer>

            {/* Edit/Confirm buttons */}
            {isEditing ? (
              <ButtonGroup>
                <SecondaryButton onClick={handleCancelEdit}>
                  Cancel
                </SecondaryButton>
                <Button onClick={handleConfirmEdit}>Save Changes</Button>
              </ButtonGroup>
            ) : (
              <Button onClick={handleEditClick}>Edit Profile</Button>
            )}
          </Card>

          {/* Account actions section */}
          {!isEditing && (
            <Card>
              <SectionTitle>Account Actions</SectionTitle>
              <ButtonGroup>
                <Button onClick={() => navigate("/profile/change-password")}>
                  Change Password
                </Button>
                <DangerButton onClick={() => setShowDeleteConfirm(true)}>
                  Delete Account
                </DangerButton>
              </ButtonGroup>
            </Card>
          )}
        </>
      )}

      {/* Delete confirmation modal */}
      {showDeleteConfirm && (
        <ModalOverlay>
          <ModalContainer>
            <ModalTitle>Delete Account</ModalTitle>
            <ModalMessage>
              Are you sure you want to delete your account? This action cannot
              be undone, and all your data will be permanently removed from our
              system.
            </ModalMessage>
            <ModalActions>
              <SecondaryButton onClick={() => setShowDeleteConfirm(false)}>
                Cancel
              </SecondaryButton>
              <DangerButton onClick={handleDeleteAccount}>
                Yes, Delete My Account
              </DangerButton>
            </ModalActions>
          </ModalContainer>
        </ModalOverlay>
      )}
    </Wrapper>
  );
};

export default ProfileInfo;
