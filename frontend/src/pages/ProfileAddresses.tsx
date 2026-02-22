import React, { useEffect, useState } from "react";
import styled from "styled-components";
import CircularProgress from "@mui/material/CircularProgress";
import Snackbar from "@mui/material/Snackbar";
import MuiAlert from "@mui/material/Alert";
import useNavigateWithScroll from "../utils/useNavigateWithScroll";
import Skeleton from "@mui/material/Skeleton";

// Icons
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import StarIcon from "@mui/icons-material/Star";
import StarOutlineIcon from "@mui/icons-material/StarOutline";

import {
  deleteAddress as deleteAddressApi, // Renamed to avoid conflict,
  getAddresses,
  setDefaultAddress,
} from "../config/addressesApi";

// Type definitions for address
interface Address {
  id: number;
  name: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  isDefault: boolean;
}
// Animation keyframes
const fadeIn = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;
// Styled Components with modern design
const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  ${fadeIn}
  animation: fadeIn 0.8s ease-out;
  @media (max-width: 768px) {
    padding: 16px;
  }
`;

const PageHeader = styled.div`
  margin-bottom: 32px;

  @media (max-width: 768px) {
    margin-bottom: 24px;
  }
`;

const Title = styled.h2`
  font-size: 2rem;
  margin-bottom: 8px;
  color: ${({ theme }) => theme.text};
  font-weight: 700;

  @media (max-width: 768px) {
    font-size: 1.75rem;
  }
`;

const Description = styled.p`
  font-size: 1rem;
  color: ${({ theme }) => theme.textSecondary || "#666"};
  line-height: 1.5;
`;

const AddressGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
  margin-bottom: 32px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 16px;
  }
`;

const AddressCard = styled.div<{ isDefault: boolean }>`
  background-color: ${({ theme }) => theme.cardBackground || "#fff"};
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  position: relative;
  border: 2px solid
    ${({ theme, isDefault }) =>
      isDefault ? theme.primary || "#3e63dd" : "transparent"};

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
  }
`;

const DefaultBadge = styled.div`
  position: absolute;
  top: 16px;
  right: 16px;
  background-color: ${({ theme }) => theme.primary || "#3e63dd"};
  color: white;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 4px;
`;

const AddressCardContent = styled.div`
  padding: 24px;
`;

const AddressHeader = styled.div`
  display: flex;
  align-items: flex-start;
  margin-bottom: 16px;
`;

const AddressIconWrapper = styled.div`
  background-color: ${({ theme }) => `${theme.primary}15` || "#3e63dd15"};
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
`;

const AddressName = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
  margin: 0;
  padding-right: 40px;
`;

const AddressDetails = styled.div`
  color: ${({ theme }) => theme.text || "#333"};
  font-size: 15px;
  line-height: 1.6;
  margin-bottom: 24px;
`;

const AddressLine = styled.p`
  margin: 0 0 4px 0;
`;

const Divider = styled.hr`
  border: 0;
  height: 1px;
  background-color: ${({ theme }) => theme.backgroundSecondary};
  margin: 16px 0;
`;

const AddressActions = styled.div`
  display: flex;
  justify-content: space-between;
  padding-top: 8px;
`;

const ActionButton = styled.button`
  background: transparent;
  border: none;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 8px;
  cursor: pointer;
  color: ${({ theme }) => theme.text || "#666"};
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme.primary};
    color: ${({ theme }) => theme.background};
  }
`;

const SetDefaultButton = styled(ActionButton)<{ isDefault: boolean }>`
  color: ${({ theme, isDefault }) => (isDefault ? theme.primary : theme.text)};
`;

const AddButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background-color: ${({ theme }) => theme.primary};
  color: white;
  border: none;
  border-radius: 12px;
  padding: 16px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  width: 100%;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme.buttonHoverPrimary};
  }
`;

const NoAddressContainer = styled.div`
  background-color: ${({ theme }) => theme.cardBackground || "#fff"};
  border-radius: 16px;
  padding: 48px 24px;
  text-align: center;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  margin-bottom: 32px;

  @media (max-width: 768px) {
    padding: 32px 16px;
  }
`;

const EmptyStateIcon = styled.div`
  font-size: 64px;
  color: ${({ theme }) => theme.primary || "#3e63dd"};
  margin-bottom: 24px;
  opacity: 0.8;
`;

const NoAddressTitle = styled.h3`
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 16px;
  color: ${({ theme }) => theme.text};
`;

const NoAddressText = styled.p`
  font-size: 1rem;
  color: ${({ theme }) => theme.textSecondary || "#666"};
  margin-bottom: 24px;
  max-width: 400px;
  margin-left: auto;
  margin-right: auto;
`;

const LoadingWrapper = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 50vh;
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
  max-width: 400px;
  width: 90%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);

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
`;

const ModalActions = styled.div`
  display: flex;
  gap: 16px;

  @media (max-width: 480px) {
    flex-direction: column;
  }
`;

const ConfirmDeleteButton = styled.button`
  flex: 1;
  background-color: ${({ theme }) => theme.errorBackground || "#e53e3e"};
  color: white;
  padding: 14px;
  border: none;
  border-radius: 12px;
  font-weight: 600;
  font-size: 15px;
  cursor: pointer;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme.errorHoverBackground};
  }
`;

const CancelDeleteButton = styled.button`
  flex: 1;
  background-color: ${({ theme }) => theme.buttonSecondary};
  color: ${({ theme }) => theme.text};
  padding: 14px;
  border: none;
  border-radius: 12px;
  font-weight: 600;
  font-size: 15px;
  cursor: pointer;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme.buttonSecondary};
  }
`;

const ProfileAddresses = () => {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteAddress, setDeleteAddressInfo] = useState<Address | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const navigate = useNavigateWithScroll();

  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        const data = await getAddresses();
        const mappedData = data.map((address: any) => ({
          id: address.address_id,
          name: address.address_line1,
          street: address.address_line1,
          city: address.city,
          state: address.state,
          zip: address.postal_code,
          isDefault: address.is_default === 1,
        }));
        setAddresses(mappedData);
      } catch (error: any) {
        console.error("Error fetching addresses:", error);
        setErrorMessage(error?.message || "Failed to load addresses.");
      } finally {
        setLoading(false);
      }
    };

    fetchAddresses();
  }, []);

  const handleDelete = async () => {
    if (deleteId === null) return;
    try {
      await deleteAddressApi(deleteId); // Using the renamed import
      setAddresses((prev) => prev.filter((address) => address.id !== deleteId));
      setShowDeleteConfirm(false);
    } catch (error) {
      setErrorMessage("Failed to delete address.");
    }
  };
  const handleSetDefault = async (addressId: number) => {
    try {
      await setDefaultAddress(addressId);
      setAddresses((prev) =>
        prev.map((address) =>
          address.id === addressId
            ? { ...address, isDefault: true }
            : { ...address, isDefault: false }
        )
      );
    } catch (error) {
      setErrorMessage("Failed to set default address.");
    }
  };

  const handleEdit = (addressId: number) => {
    window.scrollTo(0, 0); // Scroll to the top of the page
    navigate(`/profile/addresses/edit/${addressId}`);
  };

  const handleAddAddress = () => {
    window.scrollTo(0, 0); // Scroll to the top of the page
    navigate(`/profile/addresses/create`);
  };

  const confirmDeleteAddress = (address: Address) => {
    setDeleteId(address.id);
    setDeleteAddressInfo(address);
    setShowDeleteConfirm(true);
  };

  const closeSnackbar = () => {
    setErrorMessage(null);
  };
  const AddressSkeletonCard = () => (
    <AddressCard isDefault={false}>
      <AddressCardContent>
        <AddressHeader>
          <AddressIconWrapper>
            <Skeleton variant="circular" width={24} height={24} />
          </AddressIconWrapper>
          <Skeleton variant="text" width="60%" height={28} />
        </AddressHeader>

        <AddressDetails>
          <Skeleton variant="text" width="80%" />
          <Skeleton variant="text" width="50%" />
        </AddressDetails>

        <Divider />

        <AddressActions>
          <Skeleton variant="rectangular" width="30%" height={32} />
          <Skeleton variant="rectangular" width="30%" height={32} />
          <Skeleton variant="rectangular" width="30%" height={32} />
        </AddressActions>
      </AddressCardContent>
    </AddressCard>
  );
  if (loading) {
    return (
      <Container>
        <PageHeader>
          <Title>Your Addresses</Title>
          <Description>
            Manage delivery locations for your orders. You can add multiple
            addresses and set a default.
          </Description>
        </PageHeader>
        <AddressGrid>
          {[...Array(3)].map((_, i) => (
            <AddressSkeletonCard key={i} />
          ))}
        </AddressGrid>
      </Container>
    );
  }

  return (
    <Container>
      <PageHeader>
        <Title>Your Addresses</Title>
        <Description>
          Manage delivery locations for your orders. You can add multiple
          addresses and set a default.
        </Description>
      </PageHeader>

      {addresses.length === 0 ? (
        <NoAddressContainer>
          <EmptyStateIcon>
            <LocationOnIcon fontSize="inherit" />
          </EmptyStateIcon>
          <NoAddressTitle>No addresses found</NoAddressTitle>
          <NoAddressText>
            You haven't added any addresses yet. Add your first address to make
            checkout faster.
          </NoAddressText>
          <AddButton onClick={handleAddAddress}>
            <AddIcon /> Add Your First Address
          </AddButton>
        </NoAddressContainer>
      ) : (
        <>
          <AddressGrid>
            {addresses.map((address) => (
              <AddressCard key={address.id} isDefault={address.isDefault}>
                {address.isDefault && (
                  <DefaultBadge>
                    <StarIcon fontSize="small" /> Default
                  </DefaultBadge>
                )}
                <AddressCardContent>
                  <AddressHeader>
                    <AddressIconWrapper>
                      <LocationOnIcon style={{ color: "currentColor" }} />
                    </AddressIconWrapper>
                    <AddressName>{address.name}</AddressName>
                  </AddressHeader>

                  <AddressDetails>
                    <AddressLine>{address.street}</AddressLine>
                    <AddressLine>
                      {address.city}, {address.state} {address.zip}
                    </AddressLine>
                  </AddressDetails>

                  <Divider />

                  <AddressActions>
                    <ActionButton onClick={() => handleEdit(address.id)}>
                      <EditIcon fontSize="small" /> Edit
                    </ActionButton>

                    <ActionButton onClick={() => confirmDeleteAddress(address)}>
                      <DeleteIcon fontSize="small" /> Remove
                    </ActionButton>

                    {!address.isDefault && (
                      <SetDefaultButton
                        isDefault={address.isDefault}
                        onClick={() => handleSetDefault(address.id)}
                      >
                        <StarOutlineIcon fontSize="small" /> Make Default
                      </SetDefaultButton>
                    )}
                  </AddressActions>
                </AddressCardContent>
              </AddressCard>
            ))}
          </AddressGrid>

          <AddButton onClick={handleAddAddress}>
            <AddIcon /> Add New Address
          </AddButton>
        </>
      )}

      {showDeleteConfirm && (
        <ModalOverlay>
          <ModalContainer>
            <ModalTitle>Delete Address</ModalTitle>
            <ModalMessage>
              Are you sure you want to delete this address? This action cannot
              be undone.
            </ModalMessage>
            <ModalActions>
              <CancelDeleteButton onClick={() => setShowDeleteConfirm(false)}>
                Cancel
              </CancelDeleteButton>
              <ConfirmDeleteButton onClick={handleDelete}>
                Delete
              </ConfirmDeleteButton>
            </ModalActions>
          </ModalContainer>
        </ModalOverlay>
      )}

      <Snackbar
        open={!!errorMessage}
        autoHideDuration={6000}
        onClose={closeSnackbar}
      >
        <MuiAlert
          elevation={6}
          variant="filled"
          severity="error"
          onClose={closeSnackbar}
        >
          {errorMessage}
        </MuiAlert>
      </Snackbar>
    </Container>
  );
};

export default ProfileAddresses;
