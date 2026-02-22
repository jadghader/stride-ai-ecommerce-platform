import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import styled from "styled-components";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import AssignmentReturnOutlinedIcon from "@mui/icons-material/AssignmentReturnOutlined";
import { getProductVariants } from "../config/productVariantsApi";
import { getProductImages } from "../config/productImagesApi";
import { getProducts } from "../config/productsApi";
import { addToCart } from "../config/cartApi";
import {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
} from "../config/wishlistApi";

interface ProductImage {
  image_id?: number;
  product_id?: number;
  image_base64: string;
  sort_order: number;
}

interface ProductVariant {
  product_id?: number;
  variant_id?: number;
  color: string;
  size: string;
  stock_quantity: number;
  additional_price: number;
}

interface ProductData {
  product_id: number;
  name: string;
  description: string;
  price: number;
  is_featured: number;
  stock_quantity: number;
  category_id: number;
}
interface CartItem {
  product_id: number;
  variant_id: number;
  quantity: number;
}

const ProductDetail = () => {
  const { productId } = useParams<{ productId: string }>();
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [images, setImages] = useState<ProductImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    null
  );
  const [quantity, setQuantity] = useState(1);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
  const [isZoomed, setIsZoomed] = useState(false);
  const [touchZoom, setTouchZoom] = useState(false); // To track touch zoom
  const [addingToCart, setAddingToCart] = useState(false);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [cartUpdateMessage, setCartUpdateMessage] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const [product, setProduct] = useState<ProductData | null>(null);

  useEffect(() => {
    const loadWishlist = async () => {
      const data = await getWishlist();
      // Ensure all product IDs are numbers
      const productIds = data.map((item: any) => Number(item.product_id));
      setWishlist(productIds);
    };
    loadWishlist();
  }, []);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const [variantData, imageData, productData] = await Promise.all([
          getProductVariants(Number(productId)),
          getProductImages(Number(productId)),
          getProducts({
            product_id: Number(productId),
          }),
        ]);

        const sortedImages = imageData.sort(
          (a: any, b: any) => a.sort_order - b.sort_order
        );
        setVariants(variantData);
        setImages(sortedImages);
        setProduct(productData);

        // Initialize with first color
        if (variantData.length > 0) {
          const firstColor = variantData[0].color;
          setSelectedColor(firstColor);

          // Get all sizes for this color
          const sizesForColor = variantData
            .filter((v: any) => v.color === firstColor)
            .map((v: any) => v.size);

          // Set first available size
          if (sizesForColor.length > 0) {
            setSelectedSize(sizesForColor[0]);

            // Find and set the variant that matches both color and size
            const matchingVariant = variantData.find(
              (v: any) => v.color === firstColor && v.size === sizesForColor[0]
            );
            if (matchingVariant) {
              setSelectedVariant(matchingVariant);
            }
          }
        }
      } catch (error) {
        console.error("Error fetching product details:", error);
      } finally {
        setLoading(false);
      }
    };

    if (productId) fetchDetails();
  }, [productId]);

  // Get unique colors from variants
  const availableColors = [...new Set(variants.map((v) => v.color))];

  // Get available sizes for the selected color
  const availableSizes = selectedColor
    ? [
        ...new Set(
          variants.filter((v) => v.color === selectedColor).map((v) => v.size)
        ),
      ]
    : [];

  const handleThumbnailClick = (index: number) => {
    setSelectedImageIndex(index);
  };

  const handleColorSelect = (color: string) => {
    setSelectedColor(color);

    // Get all sizes available for this color
    const sizesForColor = [
      ...new Set(variants.filter((v) => v.color === color).map((v) => v.size)),
    ];

    // Reset size selection if current size is not available for new color
    if (!sizesForColor.includes(selectedSize || "")) {
      setSelectedSize(sizesForColor[0] || null);

      // Find variant with new color and first available size
      const newVariant = variants.find(
        (v) => v.color === color && v.size === sizesForColor[0]
      );
      setSelectedVariant(newVariant || null);
    } else {
      // Keep the same size but update the color
      const newVariant = variants.find(
        (v) => v.color === color && v.size === selectedSize
      );
      setSelectedVariant(newVariant || null);
    }
  };

  const handleSizeSelect = (size: string) => {
    setSelectedSize(size);

    // Find variant that matches both selected color and new size
    const newVariant = variants.find(
      (v) => v.color === selectedColor && v.size === size
    );
    setSelectedVariant(newVariant || null);
  };

  const handleAddToCart = async () => {
    if (selectedVariant && product) {
      try {
        setAddingToCart(true);
        setCartUpdateMessage(null);

        const cartData: CartItem = {
          product_id: Number(productId),
          variant_id: selectedVariant.variant_id || 0,
          quantity: quantity,
        };

        // Call the cart API
        const response = await addToCart(cartData);

        // Show success message
        setCartUpdateMessage({
          type: "success",
          message: "Item added to cart successfully!",
        });

        console.log("Added to cart response:", response);
      } catch (error: any) {
        console.error("Error adding to cart:", error);
        setCartUpdateMessage({
          type: "error",
          message:
            error?.message || "Failed to add item to cart. Please try again.",
        });
      } finally {
        setAddingToCart(false);

        // Auto-hide message after 3 seconds
        setTimeout(() => {
          setCartUpdateMessage(null);
        }, 3000);
      }
    }
  };

  const handleAddToWishlist = async () => {
    if (!productId) return;

    const isInWishlist = wishlist.includes(Number(productId));

    try {
      if (isInWishlist) {
        const data: {
          item_id: number | string;
          product_id: number | string;
        }[] = await getWishlist();

        const itemToRemove = data.find(
          (i) => Number(i.product_id) === Number(productId)
        );

        if (itemToRemove) {
          await removeFromWishlist(Number(itemToRemove.item_id));
          setWishlist((prev) =>
            prev.filter((id: number) => id !== Number(productId))
          );
          console.log("Removed from wishlist:", { productId });
        }
      } else {
        await addToWishlist({ product_id: productId });
        setWishlist((prev) => [...prev, Number(productId)]);
        console.log("Added to wishlist:", { productId });
      }
    } catch (error) {
      console.error("Error updating wishlist:", error);
    }
  };

  const handleQuantityChange = (change: number) => {
    setQuantity((prev) => {
      const newVal = prev + change;
      return newVal < 1 ? 1 : newVal;
    });
  };

  const handleImageHover = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageRef.current) return;

    const { left, top, width, height } =
      imageRef.current.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;

    setZoomPosition({ x, y });
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const rect = imageRef.current?.getBoundingClientRect();
    if (!rect) return;

    const touch = e.touches[0];
    const x = ((touch.clientX - rect.left) / rect.width) * 100;
    const y = ((touch.clientY - rect.top) / rect.height) * 100;

    setZoomPosition({ x, y });
  };

  const handleTouchStart = () => {
    setIsZoomed(true);
    setTouchZoom(true);
  };

  const handleTouchEnd = () => {
    setIsZoomed(false);
    setTouchZoom(false);
  };
  const calculateTotalPrice = () => {
    if (!product) return "0.00";

    const basePrice = product.price || 0;
    const variantPrice = selectedVariant?.additional_price || 0;

    return (basePrice + variantPrice).toFixed(2);
  };

  // Check if a specific variant (color+size) is in stock
  const isVariantInStock = (color: string, size: string) => {
    const variant = variants.find((v) => v.color === color && v.size === size);
    return variant ? variant.stock_quantity > 0 : false;
  };

  if (loading) {
    return (
      <LoadingWrapper>
        <LoadingSpinner />
        <LoadingText>Loading product details...</LoadingText>
      </LoadingWrapper>
    );
  }

  return (
    <Wrapper>
      <ProductContainer>
        {/* Image Gallery Section */}
        <ImageSection>
          {images.length > 0 && (
            <>
              <ImageGalleryContainer>
                <MainImageContainer
                  ref={imageRef}
                  onMouseMove={handleImageHover}
                  onMouseEnter={() => setIsZoomed(true)}
                  onMouseLeave={() => setIsZoomed(false)}
                  onTouchStart={handleTouchStart}
                  onTouchMove={handleTouchMove}
                  onTouchEnd={handleTouchEnd}
                >
                  <MainImage
                    style={{
                      transform: isZoomed ? "scale(2)" : "scale(1)",
                      transformOrigin: isZoomed
                        ? `${zoomPosition.x}% ${zoomPosition.y}%`
                        : "center",
                    }}
                    src={`data:image/jpeg;base64,${images[selectedImageIndex].image_base64}`}
                    alt="Product"
                  />

                  <WishlistButton onClick={handleAddToWishlist}>
                    {wishlist.includes(Number(product?.product_id)) ? (
                      <FavoriteIcon color="error" />
                    ) : (
                      <FavoriteBorderIcon />
                    )}
                  </WishlistButton>
                </MainImageContainer>

                <ThumbnailsContainer>
                  {images.map((img, index) => (
                    <Thumbnail
                      key={img.image_id || index}
                      src={`data:image/jpeg;base64,${img.image_base64}`}
                      alt={`Thumbnail ${index + 1}`}
                      isSelected={index === selectedImageIndex}
                      onClick={() => handleThumbnailClick(index)}
                    />
                  ))}
                </ThumbnailsContainer>
              </ImageGalleryContainer>
            </>
          )}
        </ImageSection>

        {/* Product Info Section */}
        <InfoSection>
          <ProductHeader>
            <ProductName>{product?.name}</ProductName>
            <PriceContainer>
              <Price>${calculateTotalPrice()}</Price>
              {selectedVariant && selectedVariant.additional_price > 0 && (
                <BasePrice>${product?.price.toFixed(2)}</BasePrice>
              )}
            </PriceContainer>
          </ProductHeader>

          <ProductDescription>{product?.description}</ProductDescription>

          {/* Color Selection */}
          <VariantSection>
            <SectionTitle>Color Options</SectionTitle>
            <ColorVariantsContainer>
              {availableColors.map((color) => (
                <ColorVariantButton
                  key={color}
                  color={color}
                  isSelected={selectedColor === color}
                  isAvailable={variants.some(
                    (v) => v.color === color && v.stock_quantity > 0
                  )}
                  onClick={() => handleColorSelect(color)}
                >
                  {color}
                  {selectedColor === color && <SelectedCheck>✓</SelectedCheck>}
                </ColorVariantButton>
              ))}
            </ColorVariantsContainer>
          </VariantSection>

          {/* Size Selection */}
          <VariantSection>
            <SectionTitle>Size Options</SectionTitle>
            <SizeVariantsContainer>
              {availableSizes.map((size) => (
                <SizeVariantButton
                  key={size}
                  isSelected={selectedSize === size}
                  isAvailable={isVariantInStock(selectedColor || "", size)}
                  onClick={() =>
                    isVariantInStock(selectedColor || "", size) &&
                    handleSizeSelect(size)
                  }
                >
                  {size}
                </SizeVariantButton>
              ))}
            </SizeVariantsContainer>

            {selectedVariant && (
              <VariantInfo>
                <StockInfo isInStock={selectedVariant.stock_quantity > 0}>
                  {selectedVariant.stock_quantity > 0
                    ? `In Stock (${selectedVariant.stock_quantity} left)`
                    : "Out of Stock"}
                </StockInfo>
              </VariantInfo>
            )}
          </VariantSection>

          <QuantitySection>
            <SectionTitle>Quantity</SectionTitle>
            <QuantityControls>
              <QuantityButton onClick={() => handleQuantityChange(-1)}>
                -
              </QuantityButton>
              <QuantityDisplay>{quantity}</QuantityDisplay>
              <QuantityButton onClick={() => handleQuantityChange(1)}>
                +
              </QuantityButton>
            </QuantityControls>
          </QuantitySection>

          <AddToCartSection>
            <AddToCartButton
              onClick={handleAddToCart}
              disabled={
                !selectedVariant ||
                selectedVariant.stock_quantity <= 0 ||
                addingToCart
              }
            >
              {addingToCart ? (
                <ButtonSpinner />
              ) : (
                <>
                  <ShoppingCartIcon style={{ fontSize: 20 }} />
                  Add to Cart
                </>
              )}
            </AddToCartButton>

            {cartUpdateMessage && (
              <CartMessage type={cartUpdateMessage.type}>
                {cartUpdateMessage.message}
              </CartMessage>
            )}
          </AddToCartSection>

          <ShippingInfo>
            <ShippingItem>
              <LocalShippingOutlinedIcon />
              <span>Free shipping on orders over $50</span>
            </ShippingItem>
            <ShippingItem>
              <AssignmentReturnOutlinedIcon />
              <span>Easy 30-day returns</span>
            </ShippingItem>
          </ShippingInfo>
        </InfoSection>
      </ProductContainer>
    </Wrapper>
  );
};

export default ProductDetail;

// Styled Components
const Wrapper = styled.div`
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
  color: ${({ theme }) => theme?.text ?? "#333"};
`;

const ButtonSpinner = styled.div`
  width: 20px;
  height: 20px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 0.8s linear infinite;

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;

const CartMessage = styled.div<{ type: "success" | "error" }>`
  margin-top: 0.75rem;
  padding: 0.75rem;
  border-radius: 6px;
  font-size: 0.875rem;
  text-align: center;
  background-color: ${({ type }) =>
    type === "success"
      ? "rgba(46, 204, 113, 0.15)"
      : "rgba(231, 76, 60, 0.15)"};
  color: ${({ type }) => (type === "success" ? "#2ecc71" : "#e74c3c")};
  border: 1px solid
    ${({ type }) => (type === "success" ? "#2ecc71" : "#e74c3c")};
  transition: all 0.3s ease;
`;

const ProductContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3rem;

  @media (max-width: 992px) {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
`;

const ImageSection = styled.div`
  position: sticky;
  top: 2rem;
  align-self: start;

  @media (max-width: 992px) {
    position: static;
    top: unset;
  }
`;

const InfoSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const ProductHeader = styled.div`
  margin-bottom: 0.5rem;
`;

const ProductName = styled.h1`
  font-size: 1.75rem;
  font-weight: 600;
  margin-bottom: 0.75rem;
  color: ${({ theme }) => theme?.text ?? "#222"};
`;

const PriceContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
`;

const Price = styled.div`
  font-size: 1.5rem;
  font-weight: 700;
  color: ${({ theme }) => theme?.primary ?? "#222"};
`;

const BasePrice = styled.div`
  font-size: 1rem;
  text-decoration: line-through;
  color: ${({ theme }) => theme?.text ?? "#999"};
`;

const ProductDescription = styled.p`
  font-size: 0.95rem;
  line-height: 1.6;
  color: ${({ theme }) => theme?.text ?? "#555"};
  margin-bottom: 1rem;
`;

const ImageGalleryContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const MainImageContainer = styled.div`
  position: relative;
  width: 100%;
  height: 500px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  cursor: zoom-in;
  @media (max-width: 768px) {
    height: 350px;
  }
`;

const MainImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.3s ease;
`;

const WishlistButton = styled.button`
  position: absolute;
  top: 15px;
  right: 15px;
  background-color: ${({ theme }) => theme?.backgroundSecondary ?? "#666"};
  border: none;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  color: ${({ theme }) => theme?.text ?? "#666"};
  z-index: 2;

  &:hover {
    background-color: #ff6b6b;
    color: white;
    transform: scale(1.05);
  }
`;

const ThumbnailsContainer = styled.div`
  display: flex;
  gap: 0.75rem;
  overflow-x: auto;
  padding: 0.5rem 0;
  scrollbar-width: thin;

  &::-webkit-scrollbar {
    height: 4px;
  }

  &::-webkit-scrollbar-track {
    background: ${({ theme }) => theme?.border ?? "#e0e0e0"};
    border-radius: 10px;
  }

  &::-webkit-scrollbar-thumb {
    background: ${({ theme }) => theme?.text ?? "#999"};
    border-radius: 10px;
  }
`;

const Thumbnail = styled.img<{ isSelected: boolean }>`
  width: 70px;
  height: 70px;
  object-fit: cover;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 2px solid
    ${({ theme, isSelected }) =>
      isSelected ? theme?.primary ?? "#007bff" : "transparent"};
  opacity: ${({ isSelected }) => (isSelected ? 1 : 0.7)};
  box-shadow: ${({ isSelected }) =>
    isSelected ? "0 2px 8px rgba(0, 0, 0, 0.15)" : "none"};

  &:hover {
    opacity: 1;
    transform: translateY(-2px);
  }
`;

const SectionTitle = styled.h3`
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 0.75rem;
  color: ${({ theme }) => theme?.text ?? "#333"};
`;

const VariantSection = styled.div`
  margin-bottom: 1rem;
`;

const ColorVariantsContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-bottom: 1rem;
`;

const ColorVariantButton = styled.button<{
  color: string;
  isSelected: boolean;
  isAvailable: boolean;
}>`
  position: relative;
  min-width: 80px;
  height: 36px;
  border-radius: 18px;
  background-color: ${({ color }) => color.toLowerCase()};
  color: ${({ color }) => {
    const c = color.toLowerCase();
    return ["white", "yellow", "pink", "light", "beige"].some((t) =>
      c.includes(t)
    )
      ? "#333"
      : "#fff";
  }};
  border: 2px solid ${({ isSelected }) => (isSelected ? "#000" : "transparent")};
  cursor: ${({ isAvailable }) => (isAvailable ? "pointer" : "not-allowed")};
  opacity: ${({ isAvailable }) => (isAvailable ? 1 : 0.5)};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.85rem;
  font-weight: 500;
  transition: all 0.2s ease;
  padding: 0 1rem;
  box-shadow: ${({ isSelected }) =>
    isSelected
      ? "0 2px 8px rgba(0, 0, 0, 0.2)"
      : "0 1px 3px rgba(0, 0, 0, 0.1)"};

  &:hover {
    transform: ${({ isAvailable }) =>
      isAvailable ? "translateY(-2px)" : "none"};
    box-shadow: ${({ isAvailable }) =>
      isAvailable
        ? "0 4px 10px rgba(0, 0, 0, 0.15)"
        : "0 1px 3px rgba(0, 0, 0, 0.1)"};
  }
`;

const SizeVariantsContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-bottom: 1rem;
`;

const SizeVariantButton = styled.button<{
  isSelected: boolean;
  isAvailable: boolean;
}>`
  position: relative;
  min-width: 50px;
  height: 36px;
  border-radius: 6px;
  background-color: ${({ isSelected }) => (isSelected ? "#f0f0f0" : "white")};
  color: #333;
  border: 1px solid
    ${({ isSelected, theme }) =>
      isSelected ? theme?.primary ?? "#007bff" : "#e0e0e0"};
  cursor: ${({ isAvailable }) => (isAvailable ? "pointer" : "not-allowed")};
  opacity: ${({ isAvailable }) => (isAvailable ? 1 : 0.5)};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.85rem;
  font-weight: 500;
  transition: all 0.2s ease;
  padding: 0 1rem;
  box-shadow: ${({ isSelected }) =>
    isSelected ? "0 2px 8px rgba(0, 0, 0, 0.1)" : "none"};

  &:hover {
    transform: ${({ isAvailable }) =>
      isAvailable ? "translateY(-2px)" : "none"};
    box-shadow: ${({ isAvailable, isSelected }) =>
      isAvailable && !isSelected ? "0 2px 5px rgba(0, 0, 0, 0.1)" : "none"};
    border-color: ${({ isAvailable, theme, isSelected }) =>
      isAvailable && !isSelected ? theme?.primary ?? "#007bff" : ""};
  }
`;

const SelectedCheck = styled.span`
  margin-left: 5px;
  font-weight: bold;
`;

const VariantInfo = styled.div`
  margin-top: 0.5rem;
`;

const StockInfo = styled.div<{ isInStock: boolean }>`
  font-size: 0.85rem;
  font-weight: 500;
  color: ${({ isInStock }) => (isInStock ? "#2ecc71" : "#e74c3c")};
`;

const QuantitySection = styled.div`
  margin-bottom: 1rem;
`;

const QuantityControls = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  height: 40px;
`;

const QuantityButton = styled.button`
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid ${({ theme }) => theme?.border ?? "#e0e0e0"};
  border-radius: 50%;
  background-color: ${({ theme }) => theme?.backgroundSecondary ?? "#666"};
  color: ${({ theme }) => theme?.text ?? "#333"};
  font-size: 1.25rem;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme?.background ?? "#f5f5f5"};
  }
`;

const QuantityDisplay = styled.div`
  font-size: 1rem;
  font-weight: 500;
  min-width: 40px;
  text-align: center;
`;

const AddToCartSection = styled.div`
  margin-bottom: 1.5rem;
`;

const AddToCartButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  background-color: ${({ theme }) => theme?.primary ?? "#007bff"};
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0.875rem 1.5rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.25s ease;
  width: 100%;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: relative;
  overflow: hidden;

  &:after {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    width: 0;
    height: 100%;
    background-color: rgba(255, 255, 255, 0.2);
    transition: width 0.3s ease;
  }

  &:hover:not(:disabled) {
    background-color: ${({ theme }) => {
      const color = theme?.primary ?? "#007bff";
      return color === "#007bff" ? "#0069d9" : color;
    }};
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }

  &:hover:not(:disabled):after {
    width: 120%;
  }

  &:disabled {
    background-color: ${({ theme }) => theme?.text ?? "#999"};
    cursor: not-allowed;
    opacity: 0.7;
  }
`;

const ShippingInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem;
  background-color: ${({ theme }) => theme?.background ?? "#f8f9fa"};
  border-radius: 8px;
`;

const ShippingItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: ${({ theme }) => theme?.text ?? "#555"};
  font-size: 0.9rem;
`;

const LoadingWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 400px;
`;

const LoadingSpinner = styled.div`
  border: 4px solid rgba(0, 0, 0, 0.1);
  border-radius: 50%;
  border-top: 4px solid ${({ theme }) => theme?.primary ?? "#007bff"};
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;

  @keyframes spin {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }
`;

const LoadingText = styled.p`
  color: ${({ theme }) => theme?.text ?? "#666"};
`;
