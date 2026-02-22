import React, { useState, useEffect } from "react";
import styled from "styled-components";
import FavoriteIcon from "@mui/icons-material/Favorite";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import { getWishlist, removeFromWishlist } from "../config/wishlistApi";
import useNavigateWithScroll from "../utils/useNavigateWithScroll";
import { getProductImages } from "../config/productImagesApi";
import { getProducts } from "../config/productsApi";
import { Skeleton } from "@mui/material";

interface Item {
  variant_id: number;
  wishlist_id: number;
  item_id: number;
  product_id: number;
  added_at: Date;
  productImage?: string;
  productName?: string;
}

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 1rem;
  font-family: "Inter", sans-serif;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
`;

const Title = styled.h1`
  font-size: 1.75rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: ${({ theme }) => theme.text}; /* Theme color for text */

  @media (max-width: 768px) {
    font-size: 1.5rem;
  }
`;

const WishlistGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1.5rem;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;

const WishlistItem = styled.div`
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 1px 3px ${({ theme }) => theme.shadow}; /* Dynamic shadow */
  background-color: ${({ theme }) =>
    theme.backgroundSecondary}; /* Dynamic background */
  transition: transform 0.2s, box-shadow 0.2s;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 4px 6px ${({ theme }) => theme.cardShadow}; /* Dynamic shadow */
  }
`;

const ItemImage = styled.div`
  width: 100%;
  height: 200px;
  background-color: ${({ theme }) =>
    theme.backgroundSecondary}; /* Dynamic background */
  position: relative;
`;

const RemoveButton = styled.button`
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: ${({ theme }) =>
    theme.errorBackground}; /* Dynamic background */
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  cursor: pointer;
  color: ${({ theme }) => theme.errorText}; /* Dynamic color */

  &:hover {
    background-color: ${({ theme }) =>
      theme.errorHoverBackground}; /* Dynamic hover background */
  }
`;

const ItemContent = styled.div`
  padding: 1.25rem;
`;

const ItemName = styled.h3`
  font-size: 1rem;
  color: ${({ theme }) => theme.text}; /* Theme color for text */
  font-weight: 600;
  margin-bottom: 0.5rem;
`;

const ItemActions = styled.div`
  display: flex;
  gap: 0.75rem;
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

const EmptyWishlist = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 1rem;
  gap: 0.5rem;
  text-align: center;
`;

const EmptyWishlistIcon = styled.div`
  width: 64px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: ${({ theme }) => theme.background}; /* Dynamic background */
`;

const ItemDate = styled.p`
  font-size: 0.75rem;
  color: ${({ theme }) => theme.textSecondary};
`;

const ProfileWishlist = () => {
  const [wishlistItems, setWishlistItems] = useState<Item[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigateWithScroll();

  useEffect(() => {
    const fetchWishlistItems = async () => {
      try {
        const data = await getWishlist();
        const enrichedItems = await Promise.all(
          data.map(async (item: Item) => {
            const productInfo = await getProducts({
              product_id: item.product_id,
            });
            const images = await getProductImages(item.product_id);

            return {
              ...item,
              productName: productInfo?.name || `Product #${item.product_id}`,
              productImage: images?.[0]?.image_base64
                ? `data:image/jpeg;base64,${images[0].image_base64}`
                : "/api/placeholder/80/80",
            };
          })
        );
        setWishlistItems(enrichedItems);
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching wishlist items:", error);
        setWishlistItems([]);
        setIsLoading(false);
      }
    };

    fetchWishlistItems();
  }, []);

  const handleRemoveFromWishlist = async (itemId: number) => {
    // Optimistically update UI
    setWishlistItems((prevItems) =>
      prevItems.filter((item) => item.item_id !== itemId)
    );

    try {
      const response = await removeFromWishlist(itemId);
      if (!response.ok) {
        console.error("Failed to remove item from wishlist");
        // Optionally re-fetch to correct UI if needed
        const freshData = await getWishlist();
        // enrich items again like you already do
        const enrichedItems = await Promise.all(
          freshData.map(async (item: Item) => {
            const productInfo = await getProducts({
              product_id: item.product_id,
            });
            const images = await getProductImages(item.product_id);

            return {
              ...item,
              productName: productInfo?.name || `Product #${item.product_id}`,
              productImage: images?.[0]?.image_base64
                ? `data:image/jpeg;base64,${images[0].image_base64}`
                : "/api/placeholder/80/80",
            };
          })
        );
        setWishlistItems(enrichedItems);
      }
    } catch (error) {
      console.error("Error removing item from wishlist:", error);
    }
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const handleAddToCart = (item: any) => {
    navigate(`/product/${item.product_id}`);
  };

  if (isLoading) {
    return (
      <Container>
        <Header>
          <Title>
            <FavoriteIcon style={{ fontSize: 28, color: "#ef4444" }} /> Your
            Wishlist
          </Title>
        </Header>
        <WishlistGrid>
          {[...Array(6)].map((_, index) => (
            <WishlistItem key={index}>
              <ItemImage>
                <Skeleton variant="rectangular" width="100%" height={200} />
              </ItemImage>
              <ItemContent>
                <Skeleton
                  variant="text"
                  width="80%"
                  height={28}
                  style={{ marginBottom: 8 }}
                />
                <Skeleton
                  variant="text"
                  width="60%"
                  height={20}
                  style={{ marginBottom: 16 }}
                />
                <Skeleton variant="rectangular" height={40} width="100%" />
              </ItemContent>
            </WishlistItem>
          ))}
        </WishlistGrid>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <Title>
          <FavoriteIcon style={{ fontSize: 28, color: "#ef4444" }} /> Your
          Wishlist
        </Title>
      </Header>

      {wishlistItems.length === 0 ? (
        <EmptyWishlist>
          <EmptyWishlistIcon>
            <FavoriteIcon style={{ fontSize: 28, color: "#ef4444" }} />
          </EmptyWishlistIcon>
          <h2 style={{ color: "#64748b" }}>Your wishlist is empty</h2>
          <p style={{ color: "#64748b" }}>
            Save items you love to your wishlist and revisit them anytime.
          </p>
        </EmptyWishlist>
      ) : (
        <WishlistGrid>
          {wishlistItems.map((item: any) => (
            <WishlistItem key={item.id || Math.random()}>
              <ItemImage>
                <img
                  src={`${item.productImage}`}
                  alt="Product"
                  style={{ width: "100%", height: "100%", objectFit: "fill" }}
                />
                <RemoveButton
                  onClick={() => handleRemoveFromWishlist(item.item_id)}
                >
                  <DeleteOutlineIcon style={{ fontSize: 20 }} />
                </RemoveButton>
              </ItemImage>
              <ItemContent>
                <ItemName>
                  {item.productName ||
                    `Product #${
                      item.product_id || Math.floor(Math.random() * 100)
                    }`}
                </ItemName>
                <ItemDate>Added on {formatDate(item.added_at)}</ItemDate>

                <ItemActions>
                  <AddToCartButton onClick={() => handleAddToCart(item)}>
                    <ShoppingCartIcon style={{ fontSize: 18 }} /> Add to Cart
                  </AddToCartButton>
                </ItemActions>
              </ItemContent>
            </WishlistItem>
          ))}
        </WishlistGrid>
      )}
    </Container>
  );
};

export default ProfileWishlist;
