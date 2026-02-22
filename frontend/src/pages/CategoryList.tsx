import React, { useEffect, useState } from "react";
import { getCategories } from "../config/categoriesApi";
import styled from "styled-components";
import useNavigateWithScroll from "../utils/useNavigateWithScroll";
import {
  ArrowForward,
  Collections,
  ErrorOutline,
  Search,
} from "@mui/icons-material";

// Types definition
interface Category {
  category_id: number;
  name: string;
  description: string;
  image_data?: string;
}

// Styled Components
const Section = styled.section`
  padding: 3rem 2rem;

  @media (max-width: 768px) {
    padding: 2rem 1rem;
  }
`;
const SectionHeader = styled.div`
  margin-bottom: 3rem; /* Added more spacing */
`;

const Title = styled.h2`
  font-size: 2.5rem;
  font-weight: 800; /* Heavier font weight for prominence */
  color: ${({ theme }) => theme.text};
  margin-bottom: 0.75rem;

  @media (max-width: 768px) {
    font-size: 2rem;
  }
`;

const Subtitle = styled.p`
  font-size: 1.15rem;
  color: ${({ theme }) => theme.textSecondary};
  max-width: 800px;
  line-height: 1.75;
  margin-bottom: 1.5rem; /* Increased margin for better separation */
`;

const SearchBar = styled.div`
  position: relative;
  margin-top: 1.5rem; /* Added margin-top for spacing from description */
  margin-bottom: 2rem;
  width: 100%;
  max-width: 600px; /* Max width for better control on larger screens */
  margin-left: auto;
  margin-right: auto;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 0.75rem 2rem 0.75rem 3rem; /* Increase left padding for more space */
  font-size: 1rem;
  border-radius: 25px;
  border: 1px solid ${({ theme }) => theme.border || "#ccc"};
  outline: none;
  transition: border-color 0.3s ease, box-shadow 0.3s ease;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.05);

  &:focus {
    border-color: ${({ theme }) => theme.primary || "#4361ee"};
    box-shadow: 0 4px 12px rgba(67, 97, 238, 0.1);
  }

  &::placeholder {
    color: ${({ theme }) => theme.textSecondary};
    font-weight: 400;
  }
`;

const SearchIcon = styled(Search)`
  position: absolute;
  left: 16px; /* Add some space between the left edge */
  top: 50%;
  transform: translateY(-50%);
  color: ${({ theme }) => theme.textSecondary};
  font-size: 1.25rem;
`;

const CategoryContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr); /* 4 cards per row */
  gap: 1.5rem;
  margin-top: 1rem;

  @media (max-width: 1200px) {
    grid-template-columns: repeat(3, 1fr);
  }

  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

const CategoryCard = styled.div`
  background-color: ${({ theme }) => theme.cardBackground || "#ffffff"};
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  height: 100%;
  display: flex;
  flex-direction: column;
  border: 1px solid ${({ theme }) => theme.border || "rgba(0, 0, 0, 0.05)"};

  &:hover {
    transform: translateY(-8px);
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.12);
  }
`;

const ImageContainer = styled.div`
  position: relative;
  width: 100%;
  height: 450px;
  background-color: ${({ theme }) => theme.background || "#f5f5f7"};
  overflow: hidden;
`;

const CategoryImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;

  ${CategoryCard}:hover & {
    transform: scale(1.05);
  }
`;

const CategoryPlaceholder = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ theme }) => theme.background || "#f5f5f7"};
  color: ${({ theme }) => theme.textSecondary};
`;

const ContentContainer = styled.div`
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  flex-grow: 1;
`;

const CategoryTitle = styled.h3`
  color: ${({ theme }) => theme.text};
  font-size: 1.5rem;
  font-weight: 700; /* Bold for better visibility */
  margin: 0 0 1rem; /* More space between title and description */
`;

const CategoryDescription = styled.p`
  color: ${({ theme }) => theme.textSecondary};
  font-size: 1rem;
  margin: 0;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  flex-grow: 1;
`;

const ViewAllButton = styled.button`
  background-color: ${({ theme }) => theme.primary || "#4361ee"};
  color: white;
  border: none;
  border-radius: 12px;
  padding: 0.75rem 1.25rem;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin-top: 1.25rem;
  width: 100%;
  box-shadow: 0 4px 12px rgba(67, 97, 238, 0.15);

  &:hover {
    background-color: ${({ theme }) => theme.buttonHoverPrimary || "#3a56d4"};
    box-shadow: 0 6px 16px rgba(67, 97, 238, 0.25);
  }

  svg {
    font-size: 1.1rem;
    transition: transform 0.2s ease;
  }

  &:hover svg {
    transform: translateX(4px);
  }
`;

const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;
`;

const LoadingSpinner = styled.div`
  width: 40px;
  height: 40px;
  border: 3px solid ${({ theme }) => theme.border || "#f0f0f0"};
  border-radius: 50%;
  border-top-color: ${({ theme }) => theme.primary || "#4361ee"};
  animation: spin 1s ease-in-out infinite;

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;

const ErrorContainer = styled.div`
  text-align: center;
  padding: 2rem;
  border-radius: 16px;
  max-width: 500px;
  margin: 2rem auto;
`;

const ErrorIcon = styled.div`
  color: ${({ theme }) => theme.errorBackground || "#ef4444"};
  font-size: 2rem;
  margin-bottom: 1rem;
`;

const ErrorMessage = styled.p`
  color: ${({ theme }) => theme.text};
  font-size: 1rem;
  margin-bottom: 1rem;
`;

const RetryButton = styled.button`
  background-color: ${({ theme }) => theme.primary || "#4361ee"};
  color: white;
  border: none;
  border-radius: 12px;
  padding: 0.75rem 1.25rem;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
`;

const CategoryList: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [filteredCategories, setFilteredCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const navigate = useNavigateWithScroll();

  const fetchCategories = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getCategories();
      setCategories(data);
      setFilteredCategories(data);
    } catch (error) {
      console.error("Error fetching categories:", error);
      setError("Unable to load categories. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    const query = event.target.value;
    setSearchQuery(query);
    if (query) {
      setFilteredCategories(
        categories.filter((category) =>
          category.name.toLowerCase().includes(query.toLowerCase())
        )
      );
    } else {
      setFilteredCategories(categories);
    }
  };

  const handleViewAll = (categoryId: number) => {
    navigate(`/products?category_id=${categoryId}`);
  };

  if (loading) {
    return (
      <Section>
        <LoadingContainer>
          <LoadingSpinner />
        </LoadingContainer>
      </Section>
    );
  }

  if (error) {
    return (
      <Section>
        <ErrorContainer>
          <ErrorIcon>
            <ErrorOutline fontSize="inherit" />
          </ErrorIcon>
          <ErrorMessage>{error}</ErrorMessage>
        </ErrorContainer>
      </Section>
    );
  }

  return (
    <Section>
      <SectionHeader>
        <Title>Browse Categories</Title>
        <Subtitle>
          Explore our wide range of products by category to find exactly what
          you're looking for.
        </Subtitle>
        <SearchBar>
          <SearchInput
            type="text"
            value={searchQuery}
            onChange={handleSearch}
            placeholder="Search for categories..."
          />
          <SearchIcon />
        </SearchBar>
      </SectionHeader>

      <CategoryContainer>
        {filteredCategories.map((category) => {
          const previewUrl = category.image_data
            ? `data:image/jpeg;base64,${category.image_data}`
            : null;

          return (
            <CategoryCard key={category.category_id}>
              <ImageContainer>
                {previewUrl ? (
                  <CategoryImage src={previewUrl} alt={category.name} />
                ) : (
                  <CategoryPlaceholder>
                    <Collections style={{ fontSize: "3rem" }} />
                  </CategoryPlaceholder>
                )}
              </ImageContainer>

              <ContentContainer>
                <CategoryTitle>{category.name}</CategoryTitle>
                {category.description && (
                  <CategoryDescription>
                    {category.description}
                  </CategoryDescription>
                )}
                <ViewAllButton
                  onClick={() => handleViewAll(category.category_id)}
                >
                  View Products <ArrowForward fontSize="small" />
                </ViewAllButton>
              </ContentContainer>
            </CategoryCard>
          );
        })}
      </CategoryContainer>
    </Section>
  );
};

export default CategoryList;
