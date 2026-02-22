import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import styled from "styled-components";
import {
  getProductVariants,
  createProductVariant,
  updateProductVariant,
  deleteProductVariant,
} from "../config/productVariantsApi";
import { Edit, Delete, Add, Close } from "@mui/icons-material";
import CircularProgress from "@mui/material/CircularProgress";
import Snackbar from "@mui/material/Snackbar";
import MuiAlert, { AlertColor } from "@mui/material/Alert";
import { ArrowBack } from "@mui/icons-material";
import useNavigateWithScroll from "../utils/useNavigateWithScroll";

interface ProductVariant {
  variant_id: number;
  product_id: number;
  size: string;
  color: string;
  additional_price: number;
  stock_quantity: number;
}

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2.5rem 1.5rem;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2.5rem;

  @media (max-width: 640px) {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
`;

const Title = styled.h2`
  font-size: 2.25rem;
  font-weight: 700;
  color: ${({ theme }) => theme.text};
  margin: 0;

  @media (max-width: 640px) {
    font-size: 1.75rem;
  }
`;

const Button = styled.button`
  padding: 0.75rem 1.5rem;
  background: ${({ theme }) => theme.buttonPrimary || "#4361ee"};
  color: white;
  border: none;
  border-radius: 12px;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.2s ease-in-out;
  box-shadow: 0 4px 12px rgba(67, 97, 238, 0.15);

  &:hover {
    background: ${({ theme }) => theme.buttonHoverPrimary || "#3a56d4"};
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(67, 97, 238, 0.25);
  }

  &:active {
    transform: translateY(0);
  }

  @media (max-width: 640px) {
    width: 100%;
    justify-content: center;
  }
`;

const SecondaryButton = styled(Button)`
  background: ${({ theme }) => theme.buttonSecondary || "#f1f3f9"};
  color: ${({ theme }) => theme.text || "#333"};
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);

  &:hover {
    background: ${({ theme }) => theme.buttonHoverPrimary || "#e4e6f0"};
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
  }
`;

const DangerButton = styled(Button)`
  background: ${({ theme }) => theme.errorBackground || "#ef4444"};
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.15);

  &:hover {
    background: ${({ theme }) => theme.errorHoverBackground || "#dc2626"};
    box-shadow: 0 6px 16px rgba(239, 68, 68, 0.25);
  }
`;

const Grid = styled.ul`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.75rem;
  padding: 0;
  list-style: none;
  margin: 0;
`;

const ProductCard = styled.li`
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
  display: flex;
  flex-direction: column;
  transition: all 0.3s ease;
  background: ${({ theme }) => theme.backgroundSecondary || "#fff"};
  border: 1px solid ${({ theme }) => theme.border || "#f0f0f0"};

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
  }
`;

const ColorSwatch = styled.div<{ color: string }>`
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background-color: ${(props) => props.color};
  border: 1px solid rgba(0, 0, 0, 0.1);
  margin-right: 8px;
`;

const VariantHeader = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 1rem;
`;

const Info = styled.div`
  margin-bottom: 1.5rem;
`;

const VariantTitle = styled.h3`
  margin: 0 0 0.25rem;
  font-size: 1.25rem;
  font-weight: 700;
  color: ${({ theme }) => theme.text};
  display: flex;
  align-items: center;
`;

const VariantProperty = styled.div`
  display: flex;
  align-items: center;
  margin-top: 0.75rem;
  color: ${({ theme }) => theme.textSecondary || "#64748b"};
  font-size: 0.95rem;
`;

const PropertyLabel = styled.span`
  font-weight: 500;
  margin-right: 0.5rem;
`;

const PropertyValue = styled.span`
  font-weight: 600;
`;

const Price = styled.p`
  font-size: 1.25rem;
  font-weight: 700;
  color: ${({ theme }) => theme.primary || "#4361ee"};
  margin: 1rem 0 0;
`;

const ActionIcons = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: auto;
  padding-top: 1rem;
  border-top: 1px solid ${({ theme }) => theme.border || "#f0f0f0"};
`;

const IconButton = styled.button`
  border: none;
  background: transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem;
  border-radius: 8px;
  transition: all 0.2s ease;

  &:hover {
    background: ${({ theme }) => theme.buttonSecondary || "#f1f3f9"};
  }
`;

const EditButton = styled(IconButton)`
  color: ${({ theme }) => theme.buttonPrimary || "#4361ee"};
`;

const DeleteButton = styled(IconButton)`
  color: ${({ theme }) => theme.errorBackground || "#ef4444"};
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
  backdrop-filter: blur(5px);
`;

const ModalContainer = styled.div`
  background: ${({ theme }) => theme.backgroundSecondary || "#fff"};
  padding: 2.5rem;
  border-radius: 24px;
  max-width: 500px;
  width: 90%;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.15);
  animation: slideIn 0.3s ease-out;

  @keyframes slideIn {
    from {
      transform: translateY(20px);
      opacity: 0;
    }
    to {
      transform: translateY(0);
      opacity: 1;
    }
  }
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
`;

const ModalTitle = styled.h3`
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  color: ${({ theme }) => theme.text || "#000"};
`;

const CloseButton = styled.button`
  background: transparent;
  border: none;
  cursor: pointer;
  color: ${({ theme }) => theme.textSecondary || "#64748b"};
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem;
  border-radius: 50%;
  transition: all 0.2s ease;

  &:hover {
    background: ${({ theme }) => theme.buttonSecondary || "#f1f3f9"};
  }
`;

const FormGroup = styled.div`
  margin-bottom: 1.5rem;
`;

const Label = styled.label`
  font-weight: 600;
  margin-bottom: 0.5rem;
  display: block;
  color: ${({ theme }) => theme.text};
  font-size: 0.95rem;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.75rem 1rem;
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.border || "#e2e8f0"};
  font-size: 1rem;
  background: ${({ theme }) => theme.inputBackground || "#f8fafc"};
  color: ${({ theme }) => theme.textDark || "#000"};
  transition: all 0.2s ease;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.primary || "#4361ee"};
    box-shadow: 0 0 0 3px rgba(67, 97, 238, 0.15);
    background: ${({ theme }) => theme.inputBackground || "#f8fafc"};
  }
`;

const ModalActions = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 2rem;

  @media (max-width: 480px) {
    flex-direction: column;
  }
`;

const LoaderContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100px; // Adjust height as needed
  color: ${({ theme }) => theme.primary}; // Customize spinner color if needed
`;

const NoData = styled.div`
  text-align: center;
  color: ${({ theme }) => theme.textSecondary || "#64748b"};
  padding: 2rem;
  border-radius: 16px;
  background: ${({ theme }) => theme.backgroundSecondary || "#fff"};
  border: 1px dashed ${({ theme }) => theme.border || "#e2e8f0"};
`;

const DeleteModalTitle = styled(ModalTitle)`
  color: ${({ theme }) => theme.errorBackground || "#ef4444"};
`;

const DeleteModalMessage = styled.p`
  margin-bottom: 1.5rem;
  color: ${({ theme }) => theme.textSecondary || "#64748b"};
  line-height: 1.6;
  font-size: 1rem;
`;

// Helper function to determine if a color is valid CSS color
const isValidColor = (color: string): boolean => {
  const s = new Option().style;
  s.color = color;
  return s.color !== "";
};

const AdminProductVariants = () => {
  const { productId } = useParams();
  const numericProductId = Number(productId);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const navigate = useNavigateWithScroll();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);
  const [formData, setFormData] = useState({
    size: "",
    color: "",
    stock_quantity: 0,
    additional_price: 0,
  });
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: AlertColor;
  }>({ open: false, message: "", severity: "success" });
  const [currentVariant, setCurrentVariant] = useState<ProductVariant | null>(
    null
  );
  const showSnackbar = (message: string, severity: AlertColor = "success") => {
    setSnackbar({ open: true, message, severity });
  };
  useEffect(() => {
    fetchVariants();
  }, []);

  const confirmDeleteVariant = (variant: ProductVariant) => {
    setDeleteId(variant.variant_id);
    setShowDeleteConfirm(true);
  };

  const fetchVariants = async () => {
    setLoading(true);
    try {
      const res = await getProductVariants(numericProductId);
      setVariants(res);
    } catch (err: any) {
      const message = err?.message || "Failed to load product variants.";
      showSnackbar(message, "error");
    }
    setLoading(false);
  };

  const handleOpenModal = (variant: ProductVariant | null = null) => {
    setEditMode(!!variant);
    setCurrentVariant(variant);
    setFormData(
      variant
        ? {
            size: variant.size,
            color: variant.color,
            stock_quantity: variant.stock_quantity,
            additional_price: variant.additional_price,
          }
        : {
            size: "",
            color: "",
            stock_quantity: 0,
            additional_price: 0,
          }
    );
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setFormData({
      size: "",
      color: "",
      stock_quantity: 0,
      additional_price: 0,
    });
    setCurrentVariant(null);
  };

  const handleSubmit = async () => {
    try {
      if (editMode && currentVariant) {
        await updateProductVariant(currentVariant?.variant_id, {
          ...formData,
          product_id: productId,
        });
        showSnackbar("Variant updated successfully");
      } else {
        await createProductVariant({
          ...formData,
          product_id: productId,
        });
      }
      showSnackbar("Variant created successfully");

      handleCloseModal();
      fetchVariants();
    } catch (err: any) {
      console.error(err);
      const message =
        err?.message || "Something went wrong while saving the variant.";
      showSnackbar(message, "error");
    }
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    try {
      await deleteProductVariant(deleteId);
      setShowDeleteConfirm(false);
      showSnackbar("Variant deleted successfully");
      fetchVariants();
    } catch (err: any) {
      const message = err?.message || "Failed to delete the variant.";
      showSnackbar(message, "error");
    }
  };

  return (
    <Container>
      <Header>
        <IconButton
          onClick={() => navigate(`/admin/products/manage?id=${productId}`)}
          title="Back to Product"
        >
          <ArrowBack />
        </IconButton>
        <Title>Product Variants</Title>
        <Button onClick={() => handleOpenModal()}>
          <Add fontSize="small" /> Add Variant
        </Button>
      </Header>

      {loading ? (
        <LoaderContainer>
          <CircularProgress />
        </LoaderContainer>
      ) : variants.length === 0 ? (
        <NoData>
          <p>No variants available for this product.</p>
        </NoData>
      ) : (
        <Grid>
          {variants.map((variant: ProductVariant) => (
            <ProductCard key={variant.variant_id}>
              <VariantHeader>
                {isValidColor(variant.color) && (
                  <ColorSwatch color={variant.color} />
                )}
                <VariantTitle>
                  {variant.size} / {variant.color}
                </VariantTitle>
              </VariantHeader>

              <Info>
                <VariantProperty>
                  <PropertyLabel>Stock:</PropertyLabel>
                  <PropertyValue>{variant.stock_quantity} units</PropertyValue>
                </VariantProperty>
                <Price>+${variant.additional_price.toFixed(2)}</Price>
              </Info>

              <ActionIcons>
                <EditButton onClick={() => handleOpenModal(variant)}>
                  <Edit fontSize="small" />
                </EditButton>
                <DeleteButton onClick={() => confirmDeleteVariant(variant)}>
                  <Delete fontSize="small" />
                </DeleteButton>
              </ActionIcons>
            </ProductCard>
          ))}
        </Grid>
      )}

      {modalOpen && (
        <ModalOverlay>
          <ModalContainer>
            <ModalHeader>
              <ModalTitle>
                {editMode ? "Edit Variant" : "Add Variant"}
              </ModalTitle>
              <CloseButton onClick={handleCloseModal}>
                <Close />
              </CloseButton>
            </ModalHeader>

            <FormGroup>
              <Label>Size</Label>
              <Input
                type="text"
                value={formData.size}
                onChange={(e) =>
                  setFormData({ ...formData, size: e.target.value })
                }
                placeholder="e.g. Small, Medium, Large"
              />
            </FormGroup>

            <FormGroup>
              <Label>Color</Label>
              <Input
                type="text"
                value={formData.color}
                onChange={(e) =>
                  setFormData({ ...formData, color: e.target.value })
                }
                placeholder="e.g. Red, Blue, Green"
              />
            </FormGroup>

            <FormGroup>
              <Label>Stock Quantity</Label>
              <Input
                type="number"
                value={formData.stock_quantity}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    stock_quantity: parseInt(e.target.value) || 0,
                  })
                }
                min="0"
              />
            </FormGroup>

            <FormGroup>
              <Label>Additional Price ($)</Label>
              <Input
                type="number"
                value={formData.additional_price}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    additional_price: parseFloat(e.target.value) || 0,
                  })
                }
                min="0"
                step="0.01"
              />
            </FormGroup>

            <ModalActions>
              <SecondaryButton onClick={handleCloseModal}>
                Cancel
              </SecondaryButton>
              <Button onClick={handleSubmit}>
                {editMode ? "Update Variant" : "Create Variant"}
              </Button>
            </ModalActions>
          </ModalContainer>
        </ModalOverlay>
      )}

      {showDeleteConfirm && (
        <ModalOverlay>
          <ModalContainer>
            <ModalHeader>
              <DeleteModalTitle>Delete Variant</DeleteModalTitle>
              <CloseButton onClick={() => setShowDeleteConfirm(false)}>
                <Close />
              </CloseButton>
            </ModalHeader>

            <DeleteModalMessage>
              Are you sure you want to delete this variant? This action cannot
              be undone and may affect inventory and orders.
            </DeleteModalMessage>

            <ModalActions>
              <SecondaryButton onClick={() => setShowDeleteConfirm(false)}>
                Cancel
              </SecondaryButton>
              <DangerButton onClick={handleDelete}>Delete Variant</DangerButton>
            </ModalActions>
          </ModalContainer>
        </ModalOverlay>
      )}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <MuiAlert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          elevation={6}
          variant="filled"
        >
          {snackbar.message}
        </MuiAlert>
      </Snackbar>
    </Container>
  );
};

export default AdminProductVariants;
