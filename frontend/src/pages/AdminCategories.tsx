import React, { useEffect, useState } from "react";
import styled from "styled-components";
import useNavigateWithScroll from "../utils/useNavigateWithScroll";
import { getCategories, deleteCategories } from "../config/categoriesApi";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import SortIcon from "@mui/icons-material/Sort";
import Alert from "@mui/material/Alert";
import Fade from "@mui/material/Fade";

// Layout Components
const PageWrapper = styled.div`
  min-height: 100vh;
  padding: 32px 16px;
`;
// Animation keyframes
const fadeIn = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;
const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  ${fadeIn}
  animation: fadeIn 0.8s ease-out;
`;

const Header = styled.header`
  margin-bottom: 32px;
`;

const PageTitle = styled.h1`
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 16px;
  color: ${({ theme }) => theme.text};
  position: relative;

  &:after {
    content: "";
    position: absolute;
    left: 0;
    bottom: -8px;
    width: 60px;
    height: 4px;
    background: ${({ theme }) => theme.primary};
    border-radius: 2px;
  }
`;

const HeaderActions = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 24px;
  gap: 16px;
  flex-wrap: wrap;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

const SearchBar = styled.div`
  display: flex;
  align-items: center;
  background: ${({ theme }) => theme.inputBackground || "#f5f5f5"};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 8px;
  padding: 8px 16px;
  flex: 1;
  min-width: 200px;

  &:focus-within {
    border-color: ${({ theme }) => theme.primary};
    box-shadow: 0 0 0 2px ${({ theme }) => theme.primary + "30"};
  }

  svg {
    color: ${({ theme }) => theme.textSecondary};
    margin-right: 8px;
  }

  input {
    border: none;
    background: transparent;
    flex: 1;
    color: ${({ theme }) => theme.text};
    font-size: 16px;
    outline: none;

    &::placeholder {
      color: ${({ theme }) => theme.textSecondary};
    }
  }
`;

const SortButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  background: ${({ theme }) =>
    theme.backgroundTertiary || theme.backgroundSecondary};
  border: 1px solid ${({ theme }) => theme.border};
  color: ${({ theme }) => theme.text};
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${({ theme }) => theme.borderHover || "#f0f0f0"};
  }

  svg {
    font-size: 18px;
  }
`;

const AddButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  background: ${({ theme }) => theme.primary};
  color: white;
  padding: 12px 20px;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 8px ${({ theme }) => theme.primary + "40"};

  &:hover {
    background: ${({ theme }) => theme.buttonHoverPrimary || theme.primary};
    transform: translateY(-2px);
    box-shadow: 0 4px 12px ${({ theme }) => theme.primary + "60"};
  }

  &:active {
    transform: translateY(0);
  }

  svg {
    font-size: 20px;
  }
`;

// Category Grid and Cards
const CategoryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;

const CategoryCard = styled.div`
  background: ${({ theme }) => theme.backgroundTertiary || "white"};
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  height: 100%;
  position: relative;
  border: 1px solid ${({ theme }) => theme.border};

  &:hover {
    transform: translateY(-6px);
    box-shadow: 0 12px 24px rgba(0, 0, 0, 0.12);

    .card-actions {
      opacity: 1;
    }
  }
`;

const ImageContainer = styled.div`
  height: 320px;
  background: ${({ theme }) => theme.backgroundSecondary || "#f5f5f5"};
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  position: relative;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.3s ease;
  }

  ${CategoryCard}:hover & img {
    transform: scale(1.05);
  }
`;

const CardContent = styled.div`
  padding: 20px;
  flex: 1;
  display: flex;

  flex-direction: column;
`;

const CategoryName = styled.h3`
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 8px;
  color: ${({ theme }) => theme.text};
`;

const CategoryDescription = styled.p`
  color: ${({ theme }) => theme.textSecondary};
  font-size: 14px;
  line-height: 1.5;
  margin: 0;
  flex: 1;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
`;

const CardActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 16px;
  opacity: 0.8;
  transition: opacity 0.2s ease;
`;

const IconButton = styled.button`
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border: none;
  transition: all 0.2s ease;
  background: ${({ theme, color }) =>
    color === "edit"
      ? theme.backgroundTertiary || "#e2e8f0"
      : theme.errorBackground + "20" || "#fee2e2"};

  svg {
    font-size: 20px;
    color: ${({ theme, color }) =>
      color === "edit" ? theme.primary : theme.errorBackground || "#e53e3e"};
  }

  &:hover {
    transform: scale(1.05);
    background: ${({ theme, color }) =>
      color === "edit"
        ? theme.buttonHoverSecondary || "#cbd5e0"
        : theme.errorBackground + "30" || "#fbd5d5"};
  }
`;

// Empty State
const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
`;

const EmptyStateTitle = styled.h3`
  font-size: 20px;
  color: ${({ theme }) => theme.text};
  margin-bottom: 16px;
`;

const EmptyStateMessage = styled.p`
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 24px;
  max-width: 400px;
`;

// Skeleton
const SkeletonCard = styled.div`
  background: ${({ theme }) => theme.backgroundTertiary || "white"};
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  height: 100%;
`;

const SkeletonImage = styled.div`
  height: 180px;
  background: linear-gradient(
    90deg,
    "#f0f0f0"} 25%,
    "#e0e0e0"} 50%,
    "#f0f0f0"} 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;

  @keyframes shimmer {
    0% {
      background-position: -200% 0;
    }
    100% {
      background-position: 200% 0;
    }
  }
`;

const SkeletonContent = styled.div`
  padding: 20px;
`;

const SkeletonTitle = styled.div`
  height: 20px;
  width: 60%;
  background: linear-gradient(
    90deg,
    "#f0f0f0"} 25%,
    "#e0e0e0"} 50%,
    "#f0f0f0"} 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: 4px;
  margin-bottom: 12px;
`;

const SkeletonText = styled.div`
  height: 14px;
  background: linear-gradient(
    90deg,
    "#f0f0f0"} 25%,
    "#e0e0e0"} 50%,
    "#f0f0f0"} 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: 4px;
  margin-bottom: 8px;

  &:last-child {
    width: 80%;
  }
`;

const SkeletonActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 16px;
`;

const SkeletonButton = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: linear-gradient(
    90deg,
    "#f0f0f0"} 25%,
    "#e0e0e0"} 50%,
    "#f0f0f0"} 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
`;

// Modal Components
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
  backdrop-filter: blur(5px);
`;

const ModalContainer = styled.div`
  background: ${({ theme }) => theme.backgroundTertiary || "white"};
  padding: 32px;
  border-radius: 20px;
  max-width: 450px;
  width: 90%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  animation: modalFadeIn 0.3s ease;

  @keyframes modalFadeIn {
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
  }
`;

const ModalTitle = styled.h3`
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 16px;
  color: ${({ theme }) => theme.text};
  text-align: center;
`;

const ModalMessage = styled.p`
  margin-bottom: 32px;
  color: ${({ theme }) => theme.textSecondary};
  text-align: center;
  font-size: 16px;
  line-height: 1.6;
`;

const ModalCategoryName = styled.div`
  background: ${({ theme }) => theme.backgroundSecondary || "#f5f5f5"};
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 24px;
  text-align: center;
  font-weight: 500;
  color: ${({ theme }) => theme.text};
  border: 1px solid ${({ theme }) => theme.border};
`;

const ModalActions = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

const ConfirmDeleteButton = styled.button`
  background-color: ${({ theme }) => theme.errorBackground || "#e53e3e"};
  color: white;
  padding: 14px;
  border: none;
  border-radius: 12px;
  font-weight: 600;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme.errorHoverBackground || "#c53030"};
    transform: translateY(-2px);
  }

  &:active {
    transform: translateY(0);
  }
`;

const CancelDeleteButton = styled.button`
  background-color: ${({ theme }) => theme.buttonSecondary || "#e2e8f0"};
  color: ${({ theme }) => theme.text};
  padding: 14px;
  border: none;
  border-radius: 12px;
  font-weight: 600;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme.buttonHoverSecondary || "#cbd5e0"};
    transform: translateY(-2px);
  }

  &:active {
    transform: translateY(0);
  }
`;

// Alert Components
const AlertContainer = styled.div`
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 1100;
  max-width: 400px;
  width: calc(100% - 48px);

  @media (max-width: 600px) {
    width: calc(100% - 32px);
    bottom: 16px;
    right: 16px;
  }
`;

// Improved Admin Categories Component
const AdminCategories = () => {
  const [categories, setCategories] = useState<any[]>([]);
  const [filteredCategories, setFilteredCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteCategory, setDeleteCategory] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [alert, setAlert] = useState({
    show: false,
    message: "",
    type: "success",
  });
  const [sortOrder, setSortOrder] = useState("asc");

  const navigate = useNavigateWithScroll();

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const data = await getCategories();
      setCategories(data);
      setFilteredCategories(data);
      setIsLoading(false);
    } catch (error) {
      console.error("Error fetching categories:", error);
      setAlert({
        show: true,
        message: "Failed to load categories. Please try again.",
        type: "error",
      });
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteCategories(deleteId);
      setAlert({
        show: true,
        message: `Category "${deleteCategory}" successfully deleted`,
        type: "success",
      });
      fetchData();
      setShowModal(false);
    } catch (error) {
      console.error("Error deleting category:", error);
      setAlert({
        show: true,
        message: "Failed to delete category. Please try again.",
        type: "error",
      });
    }
  };

  const handleEdit = (id: number) => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    navigate(`/admin/categories/manage?id=${id}`);
  };

  const handleAdd = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    navigate("/admin/categories/manage");
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);

    if (term === "") {
      setFilteredCategories(categories);
    } else {
      const filtered = categories.filter(
        (cat) =>
          cat.name.toLowerCase().includes(term) ||
          cat.description.toLowerCase().includes(term)
      );
      setFilteredCategories(filtered);
    }
  };

  const handleSort = () => {
    const newOrder = sortOrder === "asc" ? "desc" : "asc";
    setSortOrder(newOrder);

    const sorted = [...filteredCategories].sort((a, b) => {
      if (newOrder === "asc") {
        return a.name.localeCompare(b.name);
      } else {
        return b.name.localeCompare(a.name);
      }
    });

    setFilteredCategories(sorted);
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (alert.show) {
      const timer = setTimeout(() => {
        setAlert({ ...alert, show: false });
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [alert]);

  // Create skeletons for loading state
  const renderSkeletons = () => {
    return Array(6)
      .fill(0)
      .map((_, index) => (
        <SkeletonCard key={`skeleton-${index}`}>
          <SkeletonImage />
          <SkeletonContent>
            <SkeletonTitle />
            <SkeletonText />
            <SkeletonText />
            <SkeletonActions>
              <SkeletonButton />
              <SkeletonButton />
            </SkeletonActions>
          </SkeletonContent>
        </SkeletonCard>
      ));
  };

  return (
    <PageWrapper>
      <Container>
        <Header>
          <PageTitle>Manage Categories</PageTitle>

          <HeaderActions>
            <SearchBar>
              <SearchIcon />
              <input
                type="text"
                placeholder="Search categories..."
                value={searchTerm}
                onChange={handleSearch}
              />
            </SearchBar>

            <SortButton onClick={handleSort}>
              <SortIcon />
              Sort {sortOrder === "asc" ? "A-Z" : "Z-A"}
            </SortButton>

            <AddButton onClick={handleAdd}>
              <AddIcon />
              Add Category
            </AddButton>
          </HeaderActions>
        </Header>

        {isLoading ? (
          <CategoryGrid>{renderSkeletons()}</CategoryGrid>
        ) : filteredCategories.length === 0 ? (
          <EmptyState>
            <EmptyStateTitle>
              {searchTerm
                ? "No matching categories found"
                : "No categories yet"}
            </EmptyStateTitle>
            <EmptyStateMessage>
              {searchTerm
                ? "Try adjusting your search terms or clear the search field"
                : "Create your first category to get started"}
            </EmptyStateMessage>
            {!searchTerm && (
              <AddButton onClick={handleAdd}>
                <AddIcon />
                Add Your First Category
              </AddButton>
            )}
          </EmptyState>
        ) : (
          <CategoryGrid>
            {filteredCategories.map((category) => (
              <CategoryCard key={category.category_id}>
                <ImageContainer>
                  {category.image_data ? (
                    <img
                      src={`data:image/jpeg;base64,${category.image_data}`}
                      alt={category.name}
                    />
                  ) : (
                    <div
                      style={{
                        width: "100%",
                        height: "100%",
                        background: "#f0f0f0",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#aaa",
                      }}
                    >
                      No Image
                    </div>
                  )}
                </ImageContainer>

                <CardContent>
                  <CategoryName>{category.name}</CategoryName>
                  <CategoryDescription>
                    {category.description || "No description provided"}
                  </CategoryDescription>

                  <CardActions className="card-actions">
                    <IconButton
                      color="edit"
                      onClick={() => handleEdit(category.category_id)}
                      aria-label="Edit category"
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      color="delete"
                      onClick={() => {
                        setDeleteId(category.category_id);
                        setDeleteCategory(category.name);
                        setShowModal(true);
                      }}
                      aria-label="Delete category"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </CardActions>
                </CardContent>
              </CategoryCard>
            ))}
          </CategoryGrid>
        )}
      </Container>

      {/* Delete Confirmation Modal */}
      {showModal && (
        <ModalOverlay>
          <ModalContainer>
            <ModalTitle>Delete Category</ModalTitle>
            <ModalCategoryName>{deleteCategory}</ModalCategoryName>
            <ModalMessage>
              Are you sure you want to delete this category? This action cannot
              be undone and may affect related items in your inventory.
            </ModalMessage>
            <ModalActions>
              <CancelDeleteButton onClick={() => setShowModal(false)}>
                Cancel
              </CancelDeleteButton>
              <ConfirmDeleteButton onClick={handleDelete}>
                Delete
              </ConfirmDeleteButton>
            </ModalActions>
          </ModalContainer>
        </ModalOverlay>
      )}

      {/* Alert Message */}
      <Fade in={alert.show}>
        <AlertContainer>
          <Alert severity={alert.type as "success" | "error"} variant="filled">
            {alert.message}
          </Alert>
        </AlertContainer>
      </Fade>
    </PageWrapper>
  );
};

export default AdminCategories;
