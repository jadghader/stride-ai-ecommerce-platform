import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { useParams, useNavigate } from "react-router-dom";
import {
  getProducts,
  deleteProduct,
  getTotalProducts,
} from "../config/productsApi";
import StarIcon from "@mui/icons-material/Star";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { getCategories } from "../config/categoriesApi";
import useNavigateWithScroll from "../utils/useNavigateWithScroll";

interface Product {
  product_id: number;
  category_id: number;
  name: string;
  description: string;
  price: number;
  is_featured?: number;
}

const BackButtonWrapper = styled.div`
  display: flex;
  align-items: flex-start;
  color: ${({ theme }) => theme.text || "#fff"};
  margin-bottom: 1rem;
  cursor: pointer;

  svg {
    margin-right: 0.5rem;
  }

  &:hover {
    opacity: 0.8;
  }
`;

// Modal components
const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.6);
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
  transform: translateY(0);
  animation: modalAppear 0.3s ease-out;

  @keyframes modalAppear {
    from {
      opacity: 0;
      transform: translateY(30px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

const ModalTitle = styled.h3`
  margin-bottom: 16px;
  font-size: 1.5rem;
  color: ${({ theme }) => theme.text || "#000"};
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
  flex-direction: row;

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
  transition: all 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme.errorHoverBackground || "#c53030"};
    transform: translateY(-2px);
  }
`;

const CancelDeleteButton = styled.button`
  flex: 1;
  background-color: ${({ theme }) => theme.buttonSecondary || "#eee"};
  color: ${({ theme }) => theme.text || "#333"};
  padding: 14px;
  border: none;
  border-radius: 12px;
  font-weight: 600;
  font-size: 15px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme.buttonHoverSecondary || "#ddd"};
    transform: translateY(-2px);
  }
`;

// Main container
const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
  min-height: 100vh;
  display: flex;
  flex-direction: column;

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  animation: fadeIn 0.5s ease-out;
`;

const Header = styled.header`
  margin-bottom: 2rem;
  display: flex;
  flex-direction: column;
`;

const Title = styled.h1`
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 1rem;
  color: ${({ theme }) => theme.text || "#2d3748"};
  text-align: center;
`;

const ProductCount = styled.div`
  background-color: "#e2e8f0";
  color: ${({ theme }) => theme.textSecondary || "#718096"};
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  font-size: 0.9rem;
  margin-bottom: 1.5rem;
  text-align: center;
`;
const AddButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 0.875rem;
  background-color: ${({ theme }) => theme.primary || "#4299e1"};
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background-color: ${({ theme }) => theme.linkHover || "#3182ce"};
    transform: translateY(-2px);
  }

  svg {
    margin-right: 0.5rem;
  }
`;

// Skeleton loader
const SkeletonContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
`;

const SkeletonLoader = styled.div`
  background-color: "#f0f0f0";
  height: 220px;
  border-radius: 16px;
  width: 100%;
  animation: loading 1.5s infinite;

  @keyframes loading {
    0% {
      opacity: 0.6;
    }
    50% {
      opacity: 0.8;
    }
    100% {
      opacity: 0.6;
    }
  }
`;

const NoProductsMessage = styled.div`
  text-align: center;
  padding: 3rem 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  animation: fadeIn 0.5s ease-out;
`;

const NoProductsIcon = styled.div`
  font-size: 3rem;
  margin-bottom: 1.5rem;
  color: ${({ theme }) => theme.textSecondary || "#a0aec0"};
`;

const NoProductsText = styled.h3`
  font-size: 1.5rem;
  font-weight: 600;
  color: ${({ theme }) => theme.text || "#2d3748"};
  margin-bottom: 1.5rem;
`;

const ProductGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
`;

const ProductCard = styled.div`
  background: ${({ theme }) => theme.backgroundSecondary || "#fff"};
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
  position: relative;
  display: flex;
  flex-direction: column;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
  }
`;

const ProductContent = styled.div`
  padding: 1.5rem;
  flex: 1;
  position: relative;
  padding-top: 2.5rem; /* Extra space at top for badge */
`;

const FeaturedBadge = styled.div`
  position: absolute;
  top: 0.75rem;
  left: 1rem; /* Moved to left side instead of right */
  display: flex;
  align-items: center;
  padding: 0.4rem 0.75rem;
  background-color: ${({ theme }) => theme.background} !important;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  z-index: 1; /* Ensure it's above other content */

  svg {
    margin-right: 0.25rem;
    font-size: 0.9rem;
    color: ${({ theme }) => theme.primary || "#4299e1"};
  }
`;

const ProductName = styled.h3`
  font-size: 1.2rem;
  font-weight: 600;
  margin-bottom: 0.75rem;
  color: ${({ theme }) => theme.text || "#2d3748"};
  padding-right: 0.5rem; /* Ensure some space from the right edge */
  word-break: break-word; /* Allow long words to break */
`;

const ProductDescription = styled.p`
  color: ${({ theme }) => theme.textSecondary || "#718096"};
  font-size: 0.95rem;
  margin-bottom: 1.5rem;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const ProductPrice = styled.div`
  font-size: 1.2rem;
  font-weight: 700;
  color: ${({ theme }) => theme.successBackground || "#48bb78"};
  margin-bottom: 1rem;
`;

const CardActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  border-top: 1px solid ${({ theme }) => theme.border || "#e2e8f0"};
  padding-top: 1rem;
  margin-top: auto;
`;

const ActionButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem;
  border-radius: 50%;
  transition: all 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme.buttonSecondary || "#f7fafc"};
  }
`;

const EditButton = styled(ActionButton)`
  color: ${({ theme }) => theme.primary || "#4299e1"};

  &:hover {
    color: ${({ theme }) => theme.linkHover || "#3182ce"};
  }
`;

const DeleteButton = styled(ActionButton)`
  color: ${({ theme }) => theme.errorBackground || "#e53e3e"};

  &:hover {
    color: ${({ theme }) => theme.errorHoverBackground || "#c53030"};
  }
`;

const Pagination = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  margin-top: 2rem;
  margin-bottom: 2rem;
`;

const PageInfo = styled.div`
  font-size: 1rem;
  color: ${({ theme }) => theme.textSecondary || "#718096"};
  padding: 0.5rem 1rem;
  background-color: ${({ theme }) => theme.backgroundTertiary || "#f7fafc"};
  border-radius: 8px;
  display: flex;
  align-items: center;
`;

const PaginationButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem;
  background-color: ${({ theme }) => theme.backgroundSecondary || "#fff"};
  color: ${({ theme }) => theme.text || "#2d3748"};
  border: 1px solid ${({ theme }) => theme.border || "#e2e8f0"};
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.9rem;
  transition: all 0.2s ease;
  min-width: 100px;

  &:disabled {
    background-color: ${({ theme }) => theme.disabledBackground || "#f1f1f1"};
    color: ${({ theme }) => theme.disabledText || "#a0aec0"};
    cursor: not-allowed;
    border-color: ${({ theme }) => theme.disabledBorder || "#e2e8f0"};
  }

  &:hover:not(:disabled) {
    background-color: ${({ theme }) => theme.backgroundTertiary || "#f7fafc"};
    transform: translateY(-2px);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  }

  svg {
    margin-right: ${(props) =>
      props.children?.toString().includes("Previous") ? "0.5rem" : "0"};
    margin-left: ${(props) =>
      props.children?.toString().includes("Next") ? "0.5rem" : "0"};
  }
`;

const CategoryProducts = () => {
  const { categoryId } = useParams();
  const navigate =  useNavigateWithScroll();

  const [products, setProducts] = useState<Product[]>([]);
  const [categoryName, setCategoryName] = useState("Products");
  const [isLoading, setIsLoading] = useState(true);
  const [totalProducts, setTotalProducts] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const itemsPerPage = 12;

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const skip = (page - 1) * itemsPerPage;
      const data = await getProducts({
        category_id: parseInt(categoryId!),
        skip,
        limit: itemsPerPage,
      });
      setProducts(data || []);

      const categoryData = await getCategories();

      const currentCategory = categoryData.find(
        (cat: { category_id: number }) =>
          cat.category_id === parseInt(categoryId!)
      );

      if (currentCategory) {
        setCategoryName(currentCategory.name);
      } else {
        setCategoryName("Unknown Category");
      }
    } catch (error) {
      console.error("Failed to fetch products:", error);
      setProducts([]);
    }
    setIsLoading(false);
  };

  const fetchTotalProducts = async () => {
    try {
      const totalCount = await getTotalProducts(parseInt(categoryId!));
      setTotalProducts(totalCount);
      const calculatedPages = Math.ceil(totalCount / itemsPerPage);
      setTotalPages(calculatedPages || 1);
    } catch (error) {
      console.error("Failed to fetch total products:", error);
      setTotalPages(1);
    }
  };

  useEffect(() => {
    fetchTotalProducts();
    setPage(1); // Reset to page 1 when category changes
  }, [categoryId]);

  useEffect(() => {
    fetchProducts();
  }, [categoryId, page]);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteProduct(deleteId);
      fetchProducts();
      fetchTotalProducts();
      setShowModal(false);
    } catch (error) {
      console.error("Error deleting product:", error);
    }
  };

  const handleEdit = (productId: number) => {
    window.scrollTo(0, 0);
    navigate(`/admin/products/manage?id=${productId}`);
  };

  const handleAdd = () => {
    window.scrollTo(0, 0);
    navigate(`/admin/products/manage?category_id=${categoryId}`);
  };

  const displayRange = () => {
    const start = (page - 1) * itemsPerPage + 1;
    const end = Math.min(page * itemsPerPage, totalProducts);
    return `${start}-${end} of ${totalProducts}`;
  };

  return (
    <Container>
      <Header>
        <BackButtonWrapper onClick={() => navigate("/admin/products")}>
          <ArrowBackIcon />
          Back to Products
        </BackButtonWrapper>
        <Title>{categoryName}</Title>
        {!isLoading && products.length > 0 && (
          <ProductCount>{totalProducts} Products</ProductCount>
        )}
      </Header>

      {isLoading ? (
        <SkeletonContainer>
          {[...Array(itemsPerPage)].map((_, idx) => (
            <SkeletonLoader key={idx} />
          ))}
        </SkeletonContainer>
      ) : products.length === 0 ? (
        <NoProductsMessage>
          <NoProductsIcon>📦</NoProductsIcon>
          <NoProductsText>No products found in this category</NoProductsText>
          <AddButton onClick={handleAdd}>
            <AddIcon /> Add Your First Product
          </AddButton>
        </NoProductsMessage>
      ) : (
        <>
          <ProductGrid>
            {products.map((product) => (
              <ProductCard key={product.product_id}>
                {product.is_featured === 1 && (
                  <FeaturedBadge>
                    <StarIcon /> Featured
                  </FeaturedBadge>
                )}
                <ProductContent>
                  <ProductName>{product.name}</ProductName>
                  <ProductDescription>{product.description}</ProductDescription>
                  <ProductPrice>
                    ${Number(product.price).toFixed(2)}
                  </ProductPrice>
                  <CardActions>
                    <EditButton onClick={() => handleEdit(product.product_id)}>
                      <EditIcon />
                    </EditButton>
                    <DeleteButton
                      onClick={() => {
                        setDeleteId(product.product_id);
                        setShowModal(true);
                      }}
                    >
                      <DeleteIcon />
                    </DeleteButton>
                  </CardActions>
                </ProductContent>
              </ProductCard>
            ))}
            <AddButton onClick={() => handleAdd()}>
              <AddIcon /> Add New Product
            </AddButton>
          </ProductGrid>

          {totalPages > 1 && (
            <Pagination>
              <PaginationButton
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
              >
                <ChevronLeftIcon /> Previous
              </PaginationButton>

              <PageInfo>{displayRange()}</PageInfo>

              <PaginationButton
                onClick={() => setPage(page + 1)}
                disabled={page >= totalPages}
              >
                Next <ChevronRightIcon />
              </PaginationButton>
            </Pagination>
          )}
        </>
      )}

      {showModal && (
        <ModalOverlay>
          <ModalContainer>
            <ModalTitle>Delete Product</ModalTitle>
            <ModalMessage>
              Are you sure you want to delete this product? This action cannot
              be undone.
            </ModalMessage>
            <ModalActions>
              <ConfirmDeleteButton onClick={handleDelete}>
                Delete Product
              </ConfirmDeleteButton>
              <CancelDeleteButton onClick={() => setShowModal(false)}>
                Cancel
              </CancelDeleteButton>
            </ModalActions>
          </ModalContainer>
        </ModalOverlay>
      )}
    </Container>
  );
};

export default CategoryProducts;
