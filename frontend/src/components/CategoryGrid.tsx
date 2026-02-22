import React, { useEffect, useState } from "react";
import { getCategories } from "../config/categoriesApi";
import styled, { keyframes } from "styled-components";
import { ArrowForward, Collections, ErrorOutline } from "@mui/icons-material";
import useNavigateWithScroll from "../utils/useNavigateWithScroll";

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
  margin-bottom: 2rem;
`;

const Title = styled.h2`
  font-size: 2rem;
  font-weight: 700;
  color: ${({ theme }) => theme.text};
  margin-bottom: 0.5rem;

  @media (max-width: 768px) {
    font-size: 1.5rem;
  }
`;

const Subtitle = styled.p`
  font-size: 1.1rem;
  color: ${({ theme }) => theme.textSecondary};
  max-width: 700px;
  line-height: 1.6;
`;

const CategoryContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-top: 1rem;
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
  font-size: 1.25rem;
  font-weight: 600;
  margin: 0 0 0.75rem;
  line-height: 1.3;
`;

const CategoryDescription = styled.p`
  color: ${({ theme }) => theme.textSecondary};
  font-size: 0.95rem;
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
const shimmer = keyframes`
  0% {
    background-position: -400px 0;
  }
  100% {
    background-position: 400px 0;
  }
`;

const SkeletonCard = styled(CategoryCard)`
  background: linear-gradient(
    90deg,
    ${({ theme }) => theme.backgroundSecondary} 25%,
    ${({ theme }) => theme.background} 50%,
    ${({ theme }) => theme.backgroundSecondary} 75%
  );
  background-size: 800px 100%;
  animation: ${shimmer} 1.6s infinite linear;
`;
const SkeletonImage = styled.div`
  width: 100%;
  height: 450px;
  background-color: ${({ theme }) => theme.backgroundSecondary || "#f0f0f0"};
`;

const SkeletonText = styled.div`
  height: 1rem;
  background-color: ${({ theme }) => theme.backgroundSecondary || "#f0f0f0"};
  margin: 0.5rem 0;
  border-radius: 4px;

  &:first-child {
    height: 1.25rem;
    width: 60%;
  }

  &:nth-child(2) {
    width: 100%;
  }

  &:nth-child(3) {
    width: 90%;
  }
`;
const SkeletonLoader: React.FC = () => {
  return (
    <CategoryContainer>
      {[1, 2, 3, 4].map((key) => (
        <SkeletonCard key={key}>
          <SkeletonImage />
          <ContentContainer>
            <SkeletonText />
            <SkeletonText />
            <SkeletonText />
          </ContentContainer>
        </SkeletonCard>
      ))}
    </CategoryContainer>
  );
};
const CategoryGrid: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigateWithScroll();

  const fetchCategories = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getCategories();
      // Sort categories alphabetically by name
      const sortedCategories = data.sort((a: any, b: any) =>
        a.name.localeCompare(b.name)
      );
      setCategories(sortedCategories.slice(0, 4)); // Show only the first three categories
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

  const handleViewAll = () => {
    navigate("/categories"); // Navigate to the categories page
  };
  if (loading) {
    return (
      <Section>
        <SectionHeader>
          <Title>Browse Categories</Title>
          <Subtitle>
            Explore our wide range of products by category to find exactly what
            you're looking for.
          </Subtitle>
        </SectionHeader>
        <SkeletonLoader />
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
      </SectionHeader>

      <CategoryContainer>
        {categories.map((category) => {
          // Check if the category has a base64 image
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
              </ContentContainer>
            </CategoryCard>
          );
        })}
      </CategoryContainer>

      <ViewAllButton onClick={handleViewAll}>
        View All Categories <ArrowForward fontSize="small" />
      </ViewAllButton>
    </Section>
  );
};

export default CategoryGrid;
