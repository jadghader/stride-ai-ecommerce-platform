import React, { useEffect, useState } from "react";
import styled, { keyframes, css } from "styled-components";
import { useLocation } from "react-router-dom";
import { CircularProgress } from "@mui/material";
import { getCategories } from "../config/categoriesApi";
import {
  createProduct,
  generateDescription,
  getProducts,
  updateProduct,
} from "../config/productsApi";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import AddPhotoAlternateIcon from "@mui/icons-material/AddPhotoAlternate";
import InventoryIcon from "@mui/icons-material/Inventory";
import useNavigateWithScroll from "../utils/useNavigateWithScroll";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome"; // Added for the magic button

// Animations
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const slideIn = keyframes`
  from { transform: translateX(-10px); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
`;

// Common styles
const inputStyles = css`
  width: 100%;
  padding: 0.85rem 1rem;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 12px;
  font-size: 1rem;
  color: ${({ theme }) => theme.textDark};
  background: ${({ theme }) => theme.inputBackground};
  transition: all 0.2s ease;

  &:focus {
    border-color: ${({ theme }) => theme.primary};
    box-shadow: 0 0 0 2px ${({ theme }) => `${theme.primary}20`};
    outline: none;
  }

  &::placeholder {
    color: ${({ theme }) => theme.textSecondary || "#a0a0a0"};
  }
`;

// Styled components
const PageContainer = styled.div`
  max-width: 700px;
  margin: 2rem auto 4rem;
  padding: 0 1rem;
`;

const BackButton = styled.div`
  display: flex;
  align-items: center;
  color: ${({ theme }) => theme.text};
  cursor: pointer;
  margin-bottom: 1.5rem;
  font-size: 1rem;
  animation: ${slideIn} 0.3s ease;
  width: fit-content;

  svg {
    margin-right: 8px;
    font-size: 1.2rem;
  }

  &:hover {
    color: ${({ theme }) => theme.primary};
  }
`;

const ProductFormContainer = styled.div`
  background: ${({ theme }) => theme.background};
  border-radius: 16px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.08)
    animation: ${fadeIn} 0.5s ease-out;
`;

const FormHeader = styled.div`
  margin-bottom: 2rem;
`;

const Title = styled.h1`
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  color: ${({ theme }) => theme.text};
`;

const Subtitle = styled.p`
  font-size: 1rem;
  color: ${({ theme }) => theme.textSecondary};
  margin: 0;
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const FormSection = styled.div`
  margin-bottom: 2rem;
`;

const SectionTitle = styled.h3`
  font-size: 1.2rem;
  font-weight: 600;
  margin-bottom: 1.5rem;
  color: ${({ theme }) => theme.text};
  padding-bottom: 0.5rem;
  border-bottom: 1px solid ${({ theme }) => theme.border};
`;

const FormGroup = styled.div<{ fullWidth?: boolean }>`
  margin-bottom: 1.5rem;
  position: relative;
  grid-column: ${(props) => (props.fullWidth ? "1 / -1" : "auto")};
`;

const Label = styled.label`
  font-size: 0.95rem;
  font-weight: 500;
  color: ${({ theme }) => theme.textSecondary};
  display: block;
  margin-bottom: 0.6rem;
`;

const Input = styled.input`
  ${inputStyles}
`;

const TextArea = styled.textarea`
  ${inputStyles}
  min-height: 180px;
  resize: vertical;
`;
// Updated TextAreaWithButton component with bottom right positioned button
const TextAreaWithButton = styled.div`
  position: relative;
  width: 100%;
`;

// Updated MagicButton positioning to bottom right
const MagicButton = styled.button`
  position: absolute;
  bottom: 20px;
  left: 20px;
  background: ${({ theme }) => `${theme.buttonPrimary}`};
  color: white;
  border: none;
  border-radius: 8px;
  padding: 8px 12px;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  z-index: 2;

  &:hover {
    background: ${({ theme }) => `${theme.buttonHoverPrimary}25`};
    transform: translateY(-2px);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
  }
`;

// Adjusted TextArea to account for the button at the bottom
const TextAreaWithPadding = styled(TextArea)`
  padding-bottom: 46px; /* Add extra padding at the bottom to prevent text from going behind the button */
`;
const SelectWrapper = styled.div`
  position: relative;
`;

const Select = styled.select`
  ${inputStyles}
  padding-right: 2.5rem;
  appearance: none;
  -webkit-appearance: none;
  cursor: pointer;
`;

const DropdownIcon = styled(ArrowDropDownIcon)`
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
  color: ${({ theme }) => theme.textSecondary};
  font-size: 1.5rem;
`;

const CheckboxContainer = styled.div`
  display: flex;
  align-items: center;
  margin-top: 0.5rem;
`;

const StyledCheckbox = styled.input`
  appearance: none;
  -webkit-appearance: none;
  width: 20px;
  height: 20px;
  border: 2px solid ${({ theme }) => theme.border};
  border-radius: 4px;
  margin: 0;
  cursor: pointer;
  position: relative;
  transition: all 0.2s;

  &:checked {
    background-color: ${({ theme }) => theme.primary};
    border-color: ${({ theme }) => theme.primary};
  }

  &:checked:after {
    content: "✓";
    position: absolute;
    color: white;
    font-size: 14px;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
  }

  &:focus {
    outline: none;
    box-shadow: 0 0 0 2px ${({ theme }) => `${theme.primary}30`};
  }
`;

const CheckboxLabel = styled.label`
  margin-left: 10px;
  font-size: 0.95rem;
  color: ${({ theme }) => theme.text};
  cursor: pointer;
`;

const ActionLinks = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
`;

const ActionLink = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  background: ${({ theme }) => `${theme.primary}10`};
  color: ${({ theme }) => theme.primary};
  border-radius: 10px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s;

  &:hover {
    background: ${({ theme }) => `${theme.primary}20`};
    transform: translateY(-2px);
  }

  svg {
    font-size: 1.2rem;
  }
`;

const ButtonContainer = styled.div`
  margin-top: 2rem;
`;

const Button = styled.button`
  width: 100%;
  padding: 1rem;
  font-size: 1rem;
  font-weight: 600;
  background-color: ${({ theme }) => theme.buttonPrimary};
  color: ${({ theme }) => theme.buttonTextPrimary};
  border: none;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;

  &:hover {
    background-color: ${({ theme }) => theme.buttonHoverPrimary};
    transform: translateY(-2px);
    box-shadow: 0 6px 12px rgba(0, 0, 0, 0.08);
  }

  &:active {
    transform: translateY(0);
  }

  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
`;

const LoadingSpinner = styled(CircularProgress)`
  margin-right: 8px;
`;

const Snackbar = styled.div<{ success: boolean }>`
  margin-top: 1.5rem;
  padding: 1rem 1.5rem;
  border-radius: 12px;
  text-align: center;
  font-weight: 500;
  background-color: ${({ success, theme }) =>
    success ? theme.successBackground : theme.errorBackground};
  color: ${({ success, theme }) =>
    success ? theme.successText || "#fff" : theme.errorText || "#fff"};
  animation: ${fadeIn} 0.3s ease-out;
  display: flex;
  justify-content: center;
  align-items: center;
`;

// Main component
const ProductForm = () => {
  const [productName, setProductName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState<number | string>("");
  const [stockQuantity, setStockQuantity] = useState<number | string>("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [generatingDescription, setGeneratingDescription] = useState(false);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<{
    message: string;
    success: boolean;
  } | null>(null);

  const navigate = useNavigateWithScroll();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const productId = queryParams.get("id");
  const categoryIdFromQuery = queryParams.get("category_id");

  useEffect(() => {
    if (
      !productId &&
      categoryIdFromQuery &&
      !isNaN(Number(categoryIdFromQuery))
    ) {
      setCategoryId(Number(categoryIdFromQuery));
    }
  }, [categoryIdFromQuery, productId]);

  useEffect(() => {
    if (snackbar) {
      const timer = setTimeout(() => {
        setSnackbar(null);
      }, 2000); // 2000 ms = 2 seconds

      return () => clearTimeout(timer); // Clean up on unmount or snackbar change
    }
  }, [snackbar]);

  const fetchCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (error) {
      setSnackbar({ message: "Failed to fetch categories", success: false });
    }
  };

  const fetchProductData = async () => {
    if (productId) {
      try {
        setLoading(true);
        const products = await getProducts();
        const product = products.find(
          (prod: any) => prod.product_id === Number(productId)
        );

        if (product) {
          setProductName(product.name);
          setDescription(product.description);
          setPrice(product.price);
          setStockQuantity(product.stock_quantity);
          setIsFeatured(product.is_featured);
          setCategoryId(product.category_id);
        } else {
          setSnackbar({ message: "Product not found", success: false });
        }
      } catch (error) {
        setSnackbar({
          message: "Failed to fetch product data",
          success: false,
        });
      } finally {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchCategories();
    if (productId) {
      fetchProductData();
    }
  }, [productId]);

  const validateForm = () => {
    if (!productName.trim()) {
      setSnackbar({ message: "Product name is required", success: false });
      return false;
    }

    if (categoryId === null) {
      setSnackbar({ message: "Please select a category", success: false });
      return false;
    }

    if (price === "" || Number(price) < 0) {
      setSnackbar({ message: "Please enter a valid price", success: false });
      return false;
    }

    if (stockQuantity === "" || Number(stockQuantity) < 0) {
      setSnackbar({
        message: "Please enter a valid stock quantity",
        success: false,
      });
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (loading) return;

    if (!validateForm()) return;

    try {
      setLoading(true);
      const productData = {
        name: productName.trim(),
        description: description.trim(),
        price: Number(price),
        stock_quantity: Number(stockQuantity),
        is_featured: isFeatured,
        category_id: categoryId as number,
      };

      const productIdAsNumber = productId ? Number(productId) : null;

      if (productIdAsNumber) {
        await updateProduct(productIdAsNumber, productData);
        setSnackbar({ message: "Product updated successfully", success: true });
        setTimeout(() => navigate("/admin/products"), 1500);
      } else {
        const createdProduct = await createProduct(productData);
        setSnackbar({ message: "Product added successfully", success: true });
        const newProductId = createdProduct.product_id;
        setTimeout(() => {
          navigate(`/admin/products/images/${newProductId}`);
        }, 1500);
      }
    } catch (error) {
      setSnackbar({
        message: "Something went wrong. Please try again.",
        success: false,
      });
    } finally {
      setLoading(false);
    }
  };
  const handleGenerateDescription = async () => {
    if (!productName || categoryId === null) {
      setSnackbar({
        message:
          "Product name and category are required to generate a description",
        success: false,
      });
      return;
    }

    try {
      setGeneratingDescription(true);

      const selectedCategory = categories.find(
        (category) => category.category_id === categoryId
      );

      if (!selectedCategory) {
        throw new Error("Selected category not found");
      }

      const descriptionData = {
        title: productName,
        category: selectedCategory.name,
      };

      const response = await generateDescription(descriptionData);

      setDescription(response.content || "");

      setSnackbar({
        message: "Description generated successfully!",
        success: true,
      });
    } catch (error) {
      setSnackbar({
        message: "Failed to generate description. Please try again.",
        success: false,
      });
    } finally {
      setGeneratingDescription(false);
    }
  };

  const getCurrentCategoryName = () => {
    if (categoryId === null) return "";
    const category = categories.find((c) => c.category_id === categoryId);
    return category ? category.name : "";
  };
  return (
    <PageContainer>
      <BackButton onClick={() => navigate("/admin/products")}>
        <ArrowBackIcon /> Back to Products
      </BackButton>

      <ProductFormContainer>
        <FormHeader>
          <Title>{productId ? "Edit Product" : "Add New Product"}</Title>
          <Subtitle>
            {productId
              ? "Update product details and specifications"
              : "Fill in the details to create a new product"}
          </Subtitle>
        </FormHeader>

        <FormSection>
          <SectionTitle>Basic Information</SectionTitle>
          <FormGrid>
            <FormGroup fullWidth>
              <Label htmlFor="productName">Product Name*</Label>
              <Input
                id="productName"
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="Enter product name"
              />
            </FormGroup>
            <FormGroup fullWidth>
              <Label htmlFor="description">Description</Label>
              <TextAreaWithButton>
                <TextAreaWithPadding
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter product description"
                />
                <MagicButton
                  onClick={handleGenerateDescription}
                  disabled={
                    !productName || categoryId === null || generatingDescription
                  }
                  title={`Generate description based on "${productName}" in ${getCurrentCategoryName()} category`}
                >
                  {generatingDescription ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : (
                    <AutoAwesomeIcon fontSize="small" />
                  )}
                  {generatingDescription ? "Generating..." : "Auto-generate"}
                </MagicButton>
              </TextAreaWithButton>
            </FormGroup>

            <FormGroup>
              <Label htmlFor="price">Price*</Label>
              <Input
                id="price"
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
              />
            </FormGroup>

            <FormGroup>
              <Label htmlFor="stockQuantity">Stock Quantity*</Label>
              <Input
                id="stockQuantity"
                type="number"
                min="0"
                step="1"
                value={stockQuantity}
                onChange={(e) => setStockQuantity(e.target.value)}
                placeholder="0"
              />
            </FormGroup>

            <FormGroup>
              <Label htmlFor="category">Category*</Label>
              <SelectWrapper>
                <Select
                  id="category"
                  value={categoryId ?? ""}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setCategoryId(!isNaN(val) ? val : null);
                  }}
                >
                  <option value="" disabled>
                    Select a category
                  </option>
                  {categories.map((category) => (
                    <option
                      key={category.category_id}
                      value={category.category_id}
                    >
                      {category.name}
                    </option>
                  ))}
                </Select>
                <DropdownIcon />
              </SelectWrapper>
            </FormGroup>

            <FormGroup>
              <Label>Options</Label>
              <CheckboxContainer>
                <StyledCheckbox
                  id="isFeatured"
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                />
                <CheckboxLabel htmlFor="isFeatured">
                  Feature this product on homepage
                </CheckboxLabel>
              </CheckboxContainer>
            </FormGroup>
          </FormGrid>
        </FormSection>

        {productId && (
          <FormSection>
            <SectionTitle>Additional Settings</SectionTitle>
            <ActionLinks>
              <ActionLink
                onClick={() => navigate(`/admin/products/images/${productId}`)}
              >
                <AddPhotoAlternateIcon /> Manage Images
              </ActionLink>
              <ActionLink
                onClick={() =>
                  navigate(`/admin/products/variants/${productId}`)
                }
              >
                <InventoryIcon /> Manage Variants
              </ActionLink>
            </ActionLinks>
          </FormSection>
        )}

        <ButtonContainer>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? (
              <>
                <LoadingSpinner size={20} color="inherit" />
                {productId ? "Updating..." : "Creating..."}
              </>
            ) : productId ? (
              "Update Product"
            ) : (
              "Create Product"
            )}
          </Button>
        </ButtonContainer>

        {snackbar && (
          <Snackbar success={snackbar.success}>{snackbar.message}</Snackbar>
        )}
      </ProductFormContainer>
    </PageContainer>
  );
};

export default ProductForm;
