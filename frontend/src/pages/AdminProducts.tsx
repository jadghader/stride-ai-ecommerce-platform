import React, { useEffect, useState } from "react";
import styled from "styled-components";
import useNavigateWithScroll from "../utils/useNavigateWithScroll";
import { getProducts, deleteProduct } from "../config/productsApi";
import { getCategories } from "../config/categoriesApi";
import { Link } from "react-router-dom";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import StarIcon from "@mui/icons-material/Star";
import AddIcon from "@mui/icons-material/Add";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";

// Define types for Category and Product
interface Category {
  category_id: number;
  name: string;
}

interface Product {
  product_id: number;
  category_id: number;
  name: string;
  description: string;
  price: number;
  is_featured?: boolean;
}

interface CategoryMap {
  [categoryId: number]: {
    name: string;
    products: Product[];
  };
}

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
  animation: fadeIn 0.8s ease-out;
`;

const Header = styled.header`
  margin-bottom: 2.5rem;
  text-align: center;
`;

const Title = styled.h1`
  font-size: 2.25rem;
  font-weight: 700;
  color: ${({ theme }) => theme.text || "#2d3748"};
  margin-bottom: 0.5rem;
`;

const Subtitle = styled.p`
  color: ${({ theme }) => theme.textSecondary || "#718096"};
  font-size: 1.1rem;
  max-width: 600px;
  margin: 0 auto;
`;

const SkeletonCategory = styled.div`
  margin-bottom: 3.5rem;
  animation: slideIn 0.5s ease-out;
`;

const SkeletonCategoryHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid ${({ theme }) => theme.border || "#e2e8f0"};
`;

const SkeletonCategoryTitle = styled.div`
  height: 20px;
  width: 200px;
  background-color: #e2e8f0;
  border-radius: 4px;
`;

const SkeletonProductGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
`;

const SkeletonProductCard = styled.div`
  background-color: #f0f0f0;
  height: 180px;
  margin-bottom: 1rem;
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

// Main Skeleton component
const SkeletonContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 2rem;
`;

const NoProductsMessage = styled.div`
  text-align: center;
  padding: 3rem 0;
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
  margin-bottom: 1rem;
`;

const CategorySection = styled.section`
  margin-bottom: 3.5rem;
  animation: slideIn 0.5s ease-out;

  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateX(-10px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }
`;

const CategoryHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid ${({ theme }) => theme.border || "#e2e8f0"};
`;

const CategoryTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  color: ${({ theme }) => theme.text || "#2d3748"};
  display: flex;
  align-items: center;
`;

const CategoryCount = styled.span`
  background-color: ${({ theme }) => theme.background || "#e2e8f0"};
  color: ${({ theme }) => theme.textSecondary || "#718096"};
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.875rem;
  margin-left: 1rem;
`;

const ViewAllLink = styled(Link)`
  display: flex;
  align-items: center;
  font-size: 0.95rem;
  font-weight: 500;
  color: ${({ theme }) => theme.primary || "#4299e1"};
  text-decoration: none;
  transition: color 0.2s ease;

  &:hover {
    color: ${({ theme }) => theme.linkHover || "#3182ce"};
  }

  svg {
    font-size: 1.1rem;
    margin-left: 0.25rem;
  }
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
  top: 1rem;
  left: 1rem;
  background-color: ${({ theme }) =>
    theme.background}; // Ensure theme.background exists
  color: ${({ theme }) =>
    theme.text || "#7c2d12"}; // Dynamically use theme text color
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.4rem 0.75rem;
  border-radius: 2rem;
  font-size: 0.75rem;
  font-weight: 600;
  z-index: 2;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
`;

const ProductName = styled.h3`
  font-size: 1.2rem;
  font-weight: 600;
  margin-top: 1.5rem;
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
  font-size: 1.25rem;
  font-weight: 700;
  color: ${({ theme }) => theme.successBackground || "#48bb78"};
  margin-bottom: 1.5rem;
`;

const CardActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  border-top: 1px solid ${({ theme }) => theme.border || "#e2e8f0"};
  padding-top: 1rem;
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

const EmptyCategoryCard = styled.div`
  background: ${({ theme }) => theme.backgroundSecondary || "#fff"};
  border-radius: 16px;
  padding: 2rem;
  text-align: center;
  border: 2px dashed ${({ theme }) => theme.border || "#e2e8f0"};
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  grid-column: 1 / -1;
`;

const EmptyCategoryText = styled.p`
  color: ${({ theme }) => theme.textSecondary || "#718096"};
  margin-bottom: 1.5rem;
  font-size: 1.1rem;
`;

const AdminProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const navigate = useNavigateWithScroll();

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const productsData = await getProducts();
      const categoriesData = await getCategories();
      setProducts(productsData);
      setCategories(categoriesData);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteProduct(deleteId);
      fetchData();
      setShowModal(false);
    } catch (error) {
      console.error("Error deleting product:", error);
    }
  };

  const handleEdit = (productId: number) => {
    window.scrollTo(0, 0);
    navigate(`/admin/products/manage?id=${productId}`);
  };

  const handleAdd = (categoryId: number) => {
    window.scrollTo(0, 0);
    navigate(`/admin/products/manage?category_id=${categoryId}`);
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Organizing products by category ID
  const productsByCategory = products.reduce((acc: any, product: Product) => {
    const catId = product.category_id || 0;
    if (!acc[catId]) acc[catId] = [];
    acc[catId].push(product);
    return acc;
  }, {});

  // Constructing a map of category names and their associated products
  const fullCategoryMap: CategoryMap = categories.reduce((acc, cat) => {
    const categoryName = cat.name || "Unknown Category";
    acc[cat.category_id] = {
      name: categoryName,
      products: productsByCategory[cat.category_id] || [],
    };
    return acc;
  }, {} as CategoryMap);

  return (
    <Container>
      <Header>
        <Title>Product Management</Title>
        <Subtitle>Manage your product catalog by category</Subtitle>
      </Header>

      {isLoading ? (
        <SkeletonContainer>
          {Array.from({ length: 3 }).map((_, index) => (
            <SkeletonCategory key={index}>
              <SkeletonCategoryHeader>
                <SkeletonCategoryTitle />
              </SkeletonCategoryHeader>
              <SkeletonProductGrid>
                {Array.from({ length: 3 }).map((_, idx) => (
                  <SkeletonProductCard key={idx} />
                ))}
              </SkeletonProductGrid>
            </SkeletonCategory>
          ))}
        </SkeletonContainer>
      ) : Object.keys(fullCategoryMap).length === 0 ? (
        <NoProductsMessage>
          <NoProductsIcon>📦</NoProductsIcon>
          <NoProductsText>No products found</NoProductsText>
          <AddButton onClick={() => navigate("/admin/products/manage")}>
            <AddIcon /> Add Your First Product
          </AddButton>
        </NoProductsMessage>
      ) : (
        Object.entries(fullCategoryMap).map(
          ([categoryId, { name, products }]) => (
            <CategorySection key={categoryId}>
              <CategoryHeader>
                <CategoryTitle>
                  {name}
                  <CategoryCount>{products.length}</CategoryCount>
                </CategoryTitle>
                <ViewAllLink to={`/admin/products/${categoryId}`}>
                  View All <KeyboardArrowRightIcon />
                </ViewAllLink>
              </CategoryHeader>

              <ProductGrid>
                {products.length === 0 ? (
                  <EmptyCategoryCard>
                    <EmptyCategoryText>
                      No products in this category yet
                    </EmptyCategoryText>
                    <AddButton onClick={() => handleAdd(parseInt(categoryId))}>
                      <AddIcon /> Add Your First Product
                    </AddButton>
                  </EmptyCategoryCard>
                ) : (
                  <>
                    {[...products]
                      .sort(
                        (a, b) =>
                          (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0)
                      )
                      .slice(0, 3)
                      .map((product: Product) => (
                        <ProductCard key={product.product_id}>
                          {Boolean(product.is_featured) && (
                            <FeaturedBadge>
                              <StarIcon /> Featured
                            </FeaturedBadge>
                          )}
                          <ProductContent>
                            <ProductName>{product.name}</ProductName>
                            <ProductDescription>
                              {product.description}
                            </ProductDescription>
                            <ProductPrice>
                              ${product.price.toFixed(2)}
                            </ProductPrice>
                            <CardActions>
                              <EditButton
                                onClick={() => handleEdit(product.product_id)}
                              >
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
                    <AddButton onClick={() => handleAdd(parseInt(categoryId))}>
                      <AddIcon /> Add New Product
                    </AddButton>
                  </>
                )}
              </ProductGrid>
            </CategorySection>
          )
        )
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

export default AdminProducts;
