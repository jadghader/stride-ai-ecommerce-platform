import React, { useEffect, useState } from "react";
import styled, { keyframes } from "styled-components";
import useNavigateWithScroll from "../utils/useNavigateWithScroll";
import { getProducts } from "../config/productsApi";
import { getProductImages } from "../config/productImagesApi";
import {
  ArrowForward,
  Star,
  ShoppingBag,
  LocalOffer,
} from "@mui/icons-material";
import { getCategories } from "../config/categoriesApi";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";

// Types
interface Product {
  product_id: number;
  name: string;
  price: number;
  is_featured: number;
  category_id: number;
  description: string;
  stock_quantity: number;
  images?: ProductImages[];
}

interface ProductImages {
  image_id?: number;
  product_id?: number;
  image_base64: string;
  sort_order: number;
}

interface Category {
  category_id: number;
  name: string;
  description: string;
}
interface CategoryProducts {
  [categoryId: number]: Product[];
}

// Styled Components
const Section = styled.section`
  padding: 3rem 2rem;
  background-color: ${({ theme }) => theme.backgroundSecondary || "#f9fafb"};

  @media (max-width: 768px) {
    padding: 2rem 1rem;
  }
`;

const Container = styled.div`
  max-width: 1400px;
  margin: 0 auto;
`;

const SectionHeader = styled.div`
  margin-bottom: 2.5rem;
  text-align: center;
`;

const Title = styled.h2`
  font-size: 2.25rem;
  font-weight: 700;
  color: ${({ theme }) => theme.text};
  margin-bottom: 1rem;

  @media (max-width: 768px) {
    font-size: 1.75rem;
  }
`;

const Subtitle = styled.p`
  font-size: 1.1rem;
  color: ${({ theme }) => theme.textSecondary};
  max-width: 700px;
  margin: 0 auto;
  line-height: 1.6;
`;

const CategorySection = styled.div`
  margin-bottom: 3.5rem;

  &:last-child {
    margin-bottom: 0;
  }
`;

const CategoryHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;

  @media (max-width: 640px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;
  }
`;

const CategoryTitle = styled.h3`
  font-size: 1.5rem;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
  margin: 0;

  @media (max-width: 768px) {
    font-size: 1.25rem;
  }
`;

const ViewMoreLink = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: ${({ theme }) => theme.link || "#4361ee"};
  background: none;
  border: none;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 8px;
  transition: all 0.2s ease;


    svg {
      transform: translateX(4px);
    }
  }

  svg {
    transition: transform 0.2s ease;
  }
`;

const ProductsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;

  @media (max-width: 640px) {
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  }
`;

const ProductCard = styled.div`
  background-color: ${({ theme }) => theme.cardBackground || "#ffffff"};
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
  height: 100%;
  display: flex;
  flex-direction: column;
  border: 1px solid ${({ theme }) => theme.border || "rgba(0, 0, 0, 0.03)"};
  position: relative;

  &:hover {
    transform: translateY(-6px);
    box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
  }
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

const ImageContainer = styled.div`
  position: relative;
  width: 100%;
  height: 250px;
  background-color: ${({ theme }) => theme.background || "#f5f5f7"};
  overflow: hidden;
`;

const ProductImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;

  ${ProductCard}:hover & {
    transform: scale(1.05);
  }
`;

const ProductPlaceholder = styled.div`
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

const ProductTitle = styled.h4`
  color: ${({ theme }) => theme.text};
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0 0 0.5rem;
  line-height: 1.4;
`;

const ProductDescription = styled.p`
  color: ${({ theme }) => theme.textSecondary};
  font-size: 0.9rem;
  margin: 0;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const PriceRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 1.25rem;
`;

const Price = styled.span`
  color: ${({ theme }) => theme.primary || "#4361ee"};
  font-size: 1.25rem;
  font-weight: 700;
  display: flex;
  align-items: center;
`;

const StockInfo = styled.div<{ inStock: boolean }>`
  font-size: 0.8rem;
  font-weight: 500;
  color: ${({ inStock, theme }) =>
    inStock
      ? theme.successBackground || "#10b981"
      : theme.errorBackground || "#ef4444"};
`;

const AddToCartButton = styled.button`
  background-color: ${({ theme }) => theme.primary || "#4361ee"};
  color: white;
  border: none;
  border-radius: 12px;
  padding: 0.75rem;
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
`;

const shimmer = keyframes`
  0% {
    background-position: -400px 0;
  }
  100% {
    background-position: 400px 0;
  }
`;

const SkeletonCard = styled(ProductCard)`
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

const EmptyState = styled.div`
  text-align: center;
  padding: 3rem 2rem;
  color: ${({ theme }) => theme.text};
`;

const EmptyMessage = styled.p`
  color: ${({ theme }) => theme.textSecondary};
  font-size: 1.1rem;
  margin-top: 1rem;
`;

// Featured Products Component
const FeaturedProducts: React.FC = () => {
  const [featuredProducts, setFeaturedProducts] = useState<CategoryProducts>(
    {}
  );
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigateWithScroll();

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        setLoading(true);
        // Fetch categories
        const fetchedCategories = await getCategories();
        setCategories(fetchedCategories);
        // Get all products, we'll filter featured ones
        const products = await getProducts({ limit: 100 });

        // Filter featured products
        const featured = products.filter(
          (product: Product) => product.is_featured === 1
        );

        // Get images for each product
        const productsWithImages = await Promise.all(
          featured.map(async (product: Product) => {
            try {
              const images = await getProductImages(product.product_id);
              return { ...product, images };
            } catch (error) {
              console.error(
                `Failed to fetch images for product ${product.product_id}:`,
                error
              );
              return product;
            }
          })
        );

        const groupedByCategory = productsWithImages.reduce(
          (acc: CategoryProducts, product: Product) => {
            if (!acc[product.category_id]) {
              acc[product.category_id] = [];
            }
            if (acc[product.category_id].length < 3) {
              acc[product.category_id].push(product);
            }
            return acc;
          },
          {}
        );

        setFeaturedProducts(groupedByCategory);
      } catch (error) {
        console.error("Error fetching featured products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedProducts();
  }, []);

  const handleViewProduct = (productId: number) => {
    navigate(`/product/${productId}`);
  };

  const handleViewCategory = (categoryId: number) => {
    navigate(`/products?category_id=${categoryId}`);
  };
  const SkeletonProductCard = () => (
    <SkeletonCard>
      <ImageContainer>
        <SkeletonImage />
      </ImageContainer>

      <ContentContainer>
        <SkeletonText style={{ width: "70%", height: "1.2rem" }} />
        <SkeletonText style={{ width: "100%", height: "0.9rem" }} />
        <SkeletonText style={{ width: "90%", height: "0.9rem" }} />

        <PriceRow>
          <SkeletonText style={{ width: "40%", height: "1rem" }} />
          <SkeletonText style={{ width: "30%", height: "0.8rem" }} />
        </PriceRow>

        <SkeletonText
          style={{
            width: "100%",
            height: "2.5rem",
            marginTop: "1rem",
            borderRadius: "12px",
          }}
        />
      </ContentContainer>
    </SkeletonCard>
  );

  const getProductImage = (product: Product): string | null => {
    if (!product.images || product.images.length === 0) return null;

    // Sort by sort_order and get the first image
    const sortedImages = [...product.images].sort(
      (a, b) => a.sort_order - b.sort_order
    );
    return sortedImages[0]?.image_base64
      ? `data:image/jpeg;base64,${sortedImages[0].image_base64}`
      : null;
  };

  if (loading) {
    return (
      <Section>
        <Container>
          <SectionHeader>
            <Title>Featured Products</Title>
            <Subtitle>
              Discover our handpicked selection of premium products from our
              collections
            </Subtitle>
          </SectionHeader>

          <ProductsGrid>
            {[...Array(4)].map((_, index) => (
              <SkeletonProductCard key={index} />
            ))}
          </ProductsGrid>
        </Container>
      </Section>
    );
  }

  if (Object.keys(featuredProducts).length === 0) {
    return (
      <Section>
        <Container>
          <EmptyState>
            <ShoppingBag style={{ fontSize: "3rem", opacity: 0.3 }} />
            <EmptyMessage>
              No featured products available at the moment.
            </EmptyMessage>
          </EmptyState>
        </Container>
      </Section>
    );
  }

  return (
    <Section>
      <Container>
        <SectionHeader>
          <Title>Featured Products</Title>
          <Subtitle>
            Discover our handpicked selection of premium products from our
            collections
          </Subtitle>
        </SectionHeader>

        {Object.entries(featuredProducts).map(([categoryId, products]) => (
          <CategorySection key={categoryId}>
            <CategoryHeader>
              <CategoryTitle>
                {categories.find(
                  (category) => category.category_id === Number(categoryId)
                )?.name || `Collection ${categoryId}`}
              </CategoryTitle>
              <ViewMoreLink
                onClick={() => handleViewCategory(Number(categoryId))}
              >
                View all products <ArrowForward fontSize="small" />
              </ViewMoreLink>
            </CategoryHeader>

            <ProductsGrid>
              {products.map((product: Product) => {
                const productImage = getProductImage(product);
                const inStock = product.stock_quantity > 0;

                return (
                  <ProductCard
                    key={product.product_id}
                    onClick={() => handleViewProduct(product.product_id)}
                  >
                    <FeaturedBadge>
                      <Star fontSize="small" /> Featured
                    </FeaturedBadge>

                    <ImageContainer>
                      {productImage ? (
                        <ProductImage src={productImage} alt={product.name} />
                      ) : (
                        <ProductPlaceholder>
                          <ShoppingBag style={{ fontSize: "3rem" }} />
                        </ProductPlaceholder>
                      )}
                    </ImageContainer>

                    <ContentContainer>
                      <ProductTitle>{product.name}</ProductTitle>
                      <ProductDescription>
                        {product.description}
                      </ProductDescription>

                      <PriceRow>
                        <Price>
                          <LocalOffer
                            fontSize="small"
                            style={{ marginRight: "4px" }}
                          />
                          ${product.price.toFixed(2)}
                        </Price>
                        <StockInfo inStock={inStock}>
                          {inStock ? "In Stock" : "Out of Stock"}
                        </StockInfo>
                      </PriceRow>

                      <AddToCartButton>
                        <ShoppingCartIcon fontSize="small" /> Shop Now
                      </AddToCartButton>
                    </ContentContainer>
                  </ProductCard>
                );
              })}
            </ProductsGrid>
          </CategorySection>
        ))}
      </Container>
    </Section>
  );
};

export default FeaturedProducts;
