import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { useLocation } from "react-router-dom";
import { getProducts, getTotalProducts } from "../config/productsApi";
import { getProductImages } from "../config/productImagesApi";
import {
  ArrowForward,
  Star,
  ShoppingBag,
  LocalOffer,
} from "@mui/icons-material";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import useNavigateWithScroll from "../utils/useNavigateWithScroll";
import { Skeleton } from "@mui/material";
import SidebarFilters from "../components/SidebarFilters";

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

const ProductList: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [offset, setOffset] = useState(0);
  const [totalProducts, setTotalProducts] = useState(0);
  const [sortOption, setSortOption] = useState<string>("featured");
  const [priceRange, setPriceRange] = useState({ min: 0, max: 1000 });
  const [searchTerm, setSearchTerm] = useState("");

  const navigate = useNavigateWithScroll();
  const location = useLocation();

  const queryParams = new URLSearchParams(location.search);
  const categoryIdFromQuery = Number(queryParams.get("category_id")) || 0;

  useEffect(() => {
    const fetchTotalProducts = async () => {
      const total = await getTotalProducts(
        categoryIdFromQuery === 0 ? undefined : categoryIdFromQuery
      );
      setTotalProducts(total);
    };

    fetchTotalProducts();
  }, [categoryIdFromQuery]);

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        setLoading(true);
        const productsData = await getProducts({
          category_id:
            categoryIdFromQuery === 0 ? undefined : categoryIdFromQuery,
          limit: 10,
          skip: offset,
        });

        const productsWithImages = await Promise.all(
          productsData.map(async (product: Product) => {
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

        setProducts(productsWithImages);
      } catch (error) {
        console.error("Error fetching featured products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedProducts();
  }, [offset, categoryIdFromQuery]);

  useEffect(() => {
    // Filter products based on search term and price range
    const filtered = products.filter((product) => {
      // Search filter
      const nameMatch = product.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const descriptionMatch = product.description
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const searchMatch = nameMatch || descriptionMatch;

      // Price filter
      const priceMatch =
        product.price >= priceRange.min && product.price <= priceRange.max;

      // Return true if both search and price filters match
      return searchMatch && priceMatch;
    });

    setFilteredProducts(filtered);
  }, [products, searchTerm, priceRange]); // Ensure products, searchTerm, and priceRange are tracked

  const handleViewProduct = (productId: number) => {
    navigate(`/product/${productId}`);
  };

  // Function to handle search
  const handleSearch = (term: string) => {
    setSearchTerm(term);
  };

  // Function to sort products based on selected option
  const sortProducts = (products: Product[]): Product[] => {
    switch (sortOption) {
      case "name":
        return [...products].sort((a, b) => a.name.localeCompare(b.name));
      case "priceLow":
        return [...products].sort((a, b) => a.price - b.price);
      case "priceHigh":
        return [...products].sort((a, b) => b.price - a.price);
      case "inStock":
        return [...products].sort(
          (a, b) => b.stock_quantity - a.stock_quantity
        );
      case "featured":
      default:
        return [...products].sort((a, b) => b.is_featured - a.is_featured);
    }
  };

  const getProductImage = (product: Product): string | undefined => {
    if (!product.images || product.images.length === 0) return undefined;

    // Sort by sort_order and get the first image
    const sortedImages = [...product.images].sort(
      (a, b) => a.sort_order - b.sort_order
    );
    return sortedImages[0]?.image_base64
      ? `data:image/jpeg;base64,${sortedImages[0].image_base64}`
      : undefined;
  };

  const loadMore = () => {
    setOffset((prevOffset) => prevOffset + 10); // Load more by increasing offset
  };

  const hasMoreProducts = products.length < totalProducts;

  if (loading) {
    return (
      <Section>
        <Container>
          <SectionHeader>
            <Title>Products</Title>
            <Subtitle>
              Discover our premium products available for purchase.
            </Subtitle>
          </SectionHeader>
          <LayoutWrapper>
            <SidebarFilters
              sortOption={sortOption}
              setSortOption={setSortOption}
              categoryIdFromQuery={categoryIdFromQuery}
              setCategoryIdFromQuery={(id: number) => {
                navigate(`?category_id=${id}`);
              }}
              priceRange={priceRange}
              setPriceRange={setPriceRange}
              onSearch={handleSearch}
            />
            <ProductsGrid>
              {Array.from({ length: 4 }).map((_, index) => (
                <ProductSkeletonCard key={index}>
                  <Skeleton variant="rectangular" height={250} />
                  <SkeletonContainer>
                    <Skeleton variant="text" width="60%" height={28} />
                    <Skeleton variant="text" width="80%" height={20} />
                    <Skeleton variant="text" width="40%" height={20} />
                    <Skeleton variant="rectangular" height={40} />
                  </SkeletonContainer>
                </ProductSkeletonCard>
              ))}
            </ProductsGrid>
          </LayoutWrapper>
        </Container>
      </Section>
    );
  }

  // Get sorted and filtered products
  const sortedAndFilteredProducts = sortProducts(filteredProducts);

  if (!loading && sortedAndFilteredProducts.length === 0) {
    return (
      <Section>
        <Container>
          <SectionHeader>
            <Title>Products</Title>
            <Subtitle>
              Discover our premium products available for purchase.
            </Subtitle>
          </SectionHeader>
          <LayoutWrapper>
            <SidebarFilters
              sortOption={sortOption}
              setSortOption={setSortOption}
              categoryIdFromQuery={categoryIdFromQuery}
              setCategoryIdFromQuery={(id: number) => {
                navigate(`?category_id=${id}`);
              }}
              priceRange={priceRange}
              setPriceRange={setPriceRange}
              onSearch={handleSearch}
            />
            <CenteredContainer>
              <EmptyState>
                <ShoppingBag style={{ fontSize: "3rem", opacity: 0.3 }} />
                <EmptyMessage>
                  {searchTerm
                    ? `No products found matching "${searchTerm}"`
                    : "No products available at the moment."}
                </EmptyMessage>
              </EmptyState>
            </CenteredContainer>
          </LayoutWrapper>
        </Container>
      </Section>
    );
  }

  return (
    <>
      <Section>
        <Container>
          <SectionHeader>
            <Title>Products</Title>
            <Subtitle>
              Discover our premium products available for purchase.
            </Subtitle>
          </SectionHeader>
          <LayoutWrapper>
            <SidebarFilters
              sortOption={sortOption}
              setSortOption={setSortOption}
              categoryIdFromQuery={categoryIdFromQuery}
              setCategoryIdFromQuery={(id: number) => {
                navigate(`?category_id=${id}`);
              }}
              priceRange={priceRange}
              setPriceRange={setPriceRange}
              onSearch={handleSearch}
            />
            <ProductsGrid>
              {sortedAndFilteredProducts.map((product: Product) => {
                const productImage = getProductImage(product);
                const inStock = product.stock_quantity > 0;

                return (
                  <ProductCard
                    key={product.product_id}
                    onClick={() => handleViewProduct(product.product_id)}
                  >
                    {product.is_featured === 1 && (
                      <FeaturedBadge>
                        <Star fontSize="small" /> Featured
                      </FeaturedBadge>
                    )}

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
                        <ShoppingCartIcon style={{ fontSize: 20 }} />
                        Shop Now
                      </AddToCartButton>
                    </ContentContainer>
                  </ProductCard>
                );
              })}
            </ProductsGrid>
          </LayoutWrapper>

          {hasMoreProducts && sortedAndFilteredProducts.length > 0 && (
            <ViewMoreLink onClick={loadMore}>
              <ArrowForward fontSize="small" />
              Show More
            </ViewMoreLink>
          )}
        </Container>
      </Section>
    </>
  );
};

export default ProductList;
// Styled Components
const Section = styled.section`
  padding: 3rem 2rem;
  background-color: ${({ theme }) => theme.backgroundSecondary || "#f9fafb"};

  @media (max-width: 768px) {
    padding: 2rem 1rem;
  }
`;

const Container = styled.div`
  max-width: 1800px;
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
  margin: 2rem auto;

  &:hover {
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
  flex: 1;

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
  background-color: ${({ theme }) => theme.background || "#fff"};
  color: ${({ theme }) => theme.text || "#7c2d12"};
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

const EmptyState = styled.div`
  text-align: center;
`;

const EmptyMessage = styled.p`
  color: ${({ theme }) => theme.textSecondary};
  font-size: 1.1rem;
  margin-top: 1rem;
`;

const ProductSkeletonCard = styled.div`
  background: ${({ theme }) => theme.cardBackground || "#fff"};
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.05);
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const SkeletonContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 0.5rem 0;
`;

const LayoutWrapper = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 2rem; /* spacing between sidebar and product grid */

  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const CenteredContainer = styled.div`
  flex: 1; /* take remaining horizontal space next to sidebar */
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 60vh; /* ensures it takes enough vertical space to appear centered */
`;
