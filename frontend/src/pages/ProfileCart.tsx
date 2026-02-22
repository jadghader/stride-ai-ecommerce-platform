import React, { useState, useEffect } from "react";
import styled from "styled-components";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import { deleteCart, deleteItem, getCart, updateCart } from "../config/cartApi"; // Import the getCart function
import Skeleton from "@mui/material/Skeleton";
import { getProducts } from "../config/productsApi";
import { getProductImages } from "../config/productImagesApi";
import { getProductVariants } from "../config/productVariantsApi";
import { Link, useNavigate } from "react-router-dom";
import CreditCardIcon from "@mui/icons-material/CreditCard"; // Example icon
import { createOrder } from "../config/orderApi";
import { getDefaultAddress } from "../config/addressesApi";
import { Alert, Snackbar } from "@mui/material";

interface CartItem {
  cart_id: number;
  variant_id: number;
  added_at: string;
  item_id: number;
  product_id: number;
  quantity: number;
  productName?: string;
  productImage?: string;
  color?: string;
  size?: string;
}

// Styled Components
const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 1rem;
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
  color: ${({ theme }) => theme.text};

  @media (max-width: 768px) {
    font-size: 1.5rem;
  }
`;

const CheckoutButton = styled.button`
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

const CartList = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1rem;
  padding: 1rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr; // Stack items vertically on mobile
  }
`;

const CartItem = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  min-height: 400px; // Increase height for better display of buttons
  padding: 1rem;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  background-color: ${({ theme }) => theme.backgroundSecondary};
  aspect-ratio: 1; // Keep the item square-shaped
  overflow: hidden;

  @media (max-width: 768px) {
    flex-direction: column;
    padding: 1rem;
  }
`;

const ItemImage = styled.div`
  width: 100%; // Make the image smaller inside the container
  height: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  overflow: hidden;
  background-color: ${({ theme }) => theme.background};
  margin-bottom: 1rem; // Add space between the image and text

  img {
    width: 100%;
    height: 100%;
    object-fit: contain; // Keep the aspect ratio of the image intact
  }
`;

const QuantityControls = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  width: 100%;
  justify-content: space-between; // Center the buttons horizontally

  @media (max-width: 768px) {
    justify-content: space-between;
  }
`;

const QuantityButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 1px solid #e5e7eb;
  background-color: ${({ theme }) => theme?.backgroundSecondary ?? "#666"};
  cursor: pointer;
  color: ${({ theme }) => theme?.text ?? "#666"};
  &:hover {
    background-color: ${({ theme }) => theme.background};
  }
`;

const DeleteButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background-color: #fee2e2;
  color: ${({ theme }) => theme.errorBackground};
  cursor: pointer;

  &:hover {
    background-color: #fecaca;
  }
`;

const ItemInfo = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  gap: 1.5rem;

  @media (max-width: 768px) {
    width: 100%;
  }
`;

const ItemDetails = styled.div`
  flex: 1;
`;

const ItemName = styled.h3`
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
  color: ${({ theme }) => theme.text};
`;

const ItemVariant = styled.p`
  font-size: 0.875rem;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 0.25rem;
`;

const ItemDate = styled.p`
  font-size: 0.75rem;
  color: ${({ theme }) => theme.textSecondary};
`;

const QuantityWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const Quantity = styled.span`
  font-size: 1rem;
  font-weight: 500;
  min-width: 32px;
  text-align: center;
  color: ${({ theme }) => theme.text};
`;

const EmptyCart = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 1rem;
  gap: 0.5rem;
  color: ${({ theme }) => theme.textSecondary};

  text-align: center;
`;

const EmptyCartIcon = styled.div`
  width: 64px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: ${({ theme }) => theme.textSecondary};
`;
const Summary = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 2rem;
  padding: 1.5rem;
  border-radius: 12px;
  color: ${({ theme }) => theme.text};

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }
`;

const SummaryInfo = styled.div`
  @media (max-width: 768px) {
    width: 100%;
  }
`;

const SummaryText = styled.p`
  font-size: 0.875rem;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 0.25rem;
`;

const TotalItems = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
`;

const CheckoutButtonWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;

  @media (max-width: 768px) {
    width: 100%;
    justify-content: center;
  }
`;
const CheckoutButtonWithIcon = styled(CheckoutButton)`
  display: flex;
  align-items: center;
  gap: 0.5rem; // Space between icon and text
`;
const ProfileCart = () => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">(
    "success"
  );
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCartItems = async () => {
      try {
        const cartData = await getCart();

        const enrichedItems = await Promise.all(
          cartData.map(async (item: CartItem) => {
            const productInfo = await getProducts({
              product_id: item.product_id,
            });
            const images = await getProductImages(item.product_id);
            const variants = await getProductVariants(item.product_id); // Fetch variants

            const variant = variants?.[0] || {}; // Assuming the first variant is the one we want, you can adjust this logic based on your needs

            return {
              ...item,
              productName: productInfo?.name || `Product #${item.product_id}`,
              productImage: images?.[0]?.image_base64
                ? `data:image/jpeg;base64,${images[0].image_base64}`
                : "/api/placeholder/80/80",
              color: variant.color || "N/A", // Assign color
              size: variant.size || "N/A", // Assign size
            };
          })
        );

        setCartItems(enrichedItems);
        setIsLoading(false);
      } catch (error: any) {
        console.error("Error fetching cart items or products:", error);
        showSnackbar(error?.message || "Failed to load cart items.", "error");
        setIsLoading(false);
      }
    };

    fetchCartItems();
  }, []);

  const handleDecreaseQuantity = async (itemId: number, currentQty: number) => {
    if (currentQty <= 1) return;

    try {
      const newQty = currentQty - 1;
      await updateCart(itemId, { quantity: newQty });

      setCartItems((prev) =>
        prev.map((item) =>
          item.item_id === itemId ? { ...item, quantity: newQty } : item
        )
      );
    } catch (error: any) {
      console.error("Failed to update quantity:", error);
      showSnackbar(error?.message || "Failed to update quantity.", "error");
    }
  };

  const handleIncreaseQuantity = async (itemId: number, currentQty: number) => {
    try {
      const newQty = currentQty + 1;
      await updateCart(itemId, { quantity: newQty });

      setCartItems((prev) =>
        prev.map((item) =>
          item.item_id === itemId ? { ...item, quantity: newQty } : item
        )
      );
    } catch (error: any) {
      console.error("Failed to update quantity:", error);
      showSnackbar(error?.message || "Failed to update quantity.", "error");
    }
  };

  const handleRemoveItem = async (itemId: number) => {
    try {
      await deleteItem(itemId); // If API doesn't require body data, use empty object
      setCartItems((prev) => prev.filter((item) => item.item_id !== itemId));
    } catch (error: any) {
      console.error("Failed to remove item from cart:", error);
      showSnackbar(
        error?.message || "Failed to remove item from cart.",
        "error"
      );
    }
  };
  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );
  const handleCheckout = async () => {
    try {
      // Fetch the default address
      const defaultAddress = await getDefaultAddress();

      if (!defaultAddress) {
        showSnackbar(
          "No default address found. Please add one to continue.",
          "error"
        );
        navigate("/profile/addresses");
        return;
      }

      const defaultAddressId = defaultAddress?.address_id;
      console.log("Default Address ID:", defaultAddressId);

      // Prepare the order data
      const orderData = {
        address_id: defaultAddressId,
        product_details: cartItems.map((item) => ({
          product_id: item.product_id,
          variant_id: item.variant_id,
          quantity: item.quantity,
        })),
      };

      const response = await createOrder(orderData);
      console.log("Order created successfully", response);
      await deleteCart();

      showSnackbar("Order created successfully!", "success");
      setCartItems([]); // This will clear the cart UI immediately
    } catch (error: any) {
      console.error("Failed to create order:", error);
      showSnackbar(error?.message || "Failed to create order.", "error");
    }
  };

  const formatDate = (dateString: any) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const showSnackbar = (message: string, severity: "success" | "error") => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const handleCloseSnackbar = () => {
    setSnackbarOpen(false);
  };
  if (isLoading) {
    return (
      <Container>
        <Header>
          <Title>
            <Skeleton variant="text" width={200} height={32} />
          </Title>
        </Header>

        <CartList>
          {Array.from({ length: 3 }).map((_, index) => (
            <CartItem key={index}>
              <ItemImage>
                <Skeleton
                  variant="rectangular"
                  width="100%"
                  height="100%"
                  style={{ borderRadius: "8px" }}
                />
              </ItemImage>
              <ItemDetails style={{ width: "100%", padding: "0 1rem" }}>
                <Skeleton variant="text" width="80%" height={24} />
                <Skeleton variant="text" width="60%" height={20} />
                <Skeleton variant="text" width="70%" height={20} />
              </ItemDetails>
              <QuantityControls>
                <QuantityWrapper>
                  <Skeleton variant="circular" width={32} height={32} />
                  <Skeleton variant="text" width={32} height={24} />
                  <Skeleton variant="circular" width={32} height={32} />
                </QuantityWrapper>
                <Skeleton variant="circular" width={40} height={40} />
              </QuantityControls>
            </CartItem>
          ))}
        </CartList>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <Title>
          <ShoppingCartIcon />
          Your Cart
        </Title>
      </Header>

      {cartItems.length === 0 ? (
        <EmptyCart>
          <EmptyCartIcon>
            <ShoppingCartIcon />
          </EmptyCartIcon>
          <p>Your cart is empty</p>
        </EmptyCart>
      ) : (
        <CartList>
          {cartItems.map((item) => (
            <CartItem key={item.cart_id}>
              <ItemInfo>
                <Link to={`/product/${item.product_id}`} key={item.cart_id}>
                  <ItemImage>
                    <img
                      src={item.productImage}
                      alt={item.productName}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "fill",
                      }}
                    />
                  </ItemImage>
                  <ItemDetails>
                    <ItemName>{item.productName}</ItemName>
                    <ItemVariant>
                      {item.color} | {item.size}
                    </ItemVariant>
                    <ItemDate>Added on {formatDate(item.added_at)}</ItemDate>
                  </ItemDetails>
                </Link>
              </ItemInfo>
              <QuantityControls>
                <QuantityWrapper>
                  <QuantityButton
                    onClick={() =>
                      handleDecreaseQuantity(item.item_id, item.quantity)
                    }
                  >
                    <RemoveIcon />
                  </QuantityButton>
                  <Quantity>{item.quantity}</Quantity>
                  <QuantityButton
                    onClick={() =>
                      handleIncreaseQuantity(item.item_id, item.quantity)
                    }
                  >
                    <AddIcon />
                  </QuantityButton>
                </QuantityWrapper>
                <DeleteButton onClick={() => handleRemoveItem(item.item_id)}>
                  <DeleteOutlineIcon />
                </DeleteButton>
              </QuantityControls>
            </CartItem>
          ))}
        </CartList>
      )}
      {totalItems > 0 && (
        <Summary>
          <SummaryInfo>
            <SummaryText>Total Items</SummaryText>
            <TotalItems>{totalItems}</TotalItems>
          </SummaryInfo>

          <CheckoutButtonWrapper>
            <CheckoutButtonWithIcon onClick={handleCheckout}>
              <CreditCardIcon />
              Order Now
            </CheckoutButtonWithIcon>
          </CheckoutButtonWrapper>
        </Summary>
      )}

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbarSeverity}
          sx={{ width: "100%" }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default ProfileCart;
