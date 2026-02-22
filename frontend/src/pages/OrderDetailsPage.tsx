import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import styled from "styled-components";
import { getProductVariants } from "../config/productVariantsApi";

import { ArrowBack, LocalShipping, PaymentOutlined } from "@mui/icons-material";
import { getOrderById } from "../config/orderApi";
import { getProducts } from "../config/productsApi";
import { getProductImages } from "../config/productImagesApi";
import { getAddressById } from "../config/addressesApi";

// Types
interface OrderItem {
  item_id: number;
  order_id: number;
  variant_id: number;
  price: number;
  product_id: number;
  quantity: number;
  productName?: string;
  productImage?: string;
  color?: string;
  size?: string;
}

interface Order {
  address_id: number;
  order_id: number;
  user_id: number;
  status: string;
  payment_method: string;
  order_date: string;
  total_amount: number;
  tracking_number: string;
}

interface OrderDetails {
  order: Order;
  order_items: OrderItem[];
}
interface OrderStatusBadgeProps {
  status: "pending" | "shipped" | "delivered" | "cancelled"; // Define allowed status values
}
// Styled Components
const PageContainer = styled.div`
  max-width: 1000px;
  margin: 0 auto;
  padding: 2rem;
`;

const BackButton = styled.button`
  display: flex;
  align-items: center;
  background: none;
  border: none;
  color: ${({ theme }) => theme.primary};
  font-size: 1rem;
  font-weight: 500;
  padding: 0.5rem 0;
  margin-bottom: 1.5rem;
  cursor: pointer;
  transition: color 0.2s ease;

  &:hover {
    color: ${({ theme }) => theme.buttonHoverPrimary};
  }
`;

const OrderHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 1rem;
  }
`;

const OrderTitle = styled.div`
  h1 {
    font-size: 1.8rem;
    font-weight: 600;
    margin: 0 0 0.5rem 0;
    color: ${({ theme }) => theme.text};
  }

  p {
    color: ${({ theme }) => theme.textSecondary};
    margin: 0;
  }
`;

const OrderMeta = styled.div`
  text-align: right;

  @media (max-width: 768px) {
    text-align: left;
  }
`;

const OrderId = styled.div`
  font-size: 1rem;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 0.5rem;
`;

const OrderStatusBadge = styled.div<OrderStatusBadgeProps>`
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.85rem;
  font-weight: 500;
  background-color: ${({ status }) => {
    switch (status) {
      case "pending":
        return "#f39c12"; // Warning color with a soft background
      case "shipped":
        return "#3498db"; // Info color with a soft background
      case "delivered":
        return "#2ecc71"; // Success color with a soft background
      case "cancelled":
        return "#e74c3c"; // Error color with a soft background
      default:
        return "#7f8c8d"; // Secondary color if no status matches
    }
  }};
  color: white;
`;

const InfoCards = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const InfoCard = styled.div`
  background-color: ${({ theme }) => theme.backgroundSecondary};
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
`;

const InfoCardHeader = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 1rem;

  svg {
    color: ${({ theme }) => theme.primary};
    margin-right: 0.75rem;
    font-size: 1.5rem;
  }

  h3 {
    margin: 0;
    font-size: 1.1rem;
    font-weight: 600;
    color: ${({ theme }) => theme.text};
  }
`;

const InfoCardContent = styled.div`
  color: ${({ theme }) => theme.textSecondary};
  font-size: 0.95rem;

  p {
    margin: 0.5rem 0;
  }

  strong {
    font-weight: 500;
    color: ${({ theme }) => theme.text};
  }
`;

const ItemsContainer = styled.div`
  background-color: ${({ theme }) => theme.backgroundSecondary};
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  margin-bottom: 2rem;
`;

const ItemsHeader = styled.h2`
  font-size: 1.4rem;
  font-weight: 600;
  margin: 0 0 1.5rem 0;
  color: ${({ theme }) => theme.text};
`;

const ItemsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const ItemCard = styled.div`
  display: flex;
  padding: 1rem 0;
  border-bottom: 1px solid ${({ theme }) => theme.border};

  &:last-child {
    border-bottom: none;
  }

  @media (max-width: 640px) {
    flex-direction: column;
    gap: 1rem;
  }
`;

const ItemImage = styled.div`
  width: 100px;
  height: 100px;
  margin-right: 1.5rem;
  border-radius: 8px;
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }

  @media (max-width: 640px) {
    margin-right: 0;
  }
`;

const ItemDetails = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
`;

const ItemName = styled.h4`
  font-size: 1.1rem;
  font-weight: 500;
  margin: 0 0 0.5rem 0;
  color: ${({ theme }) => theme.text};
`;

const ItemMeta = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 1rem 2rem;
  font-size: 0.9rem;
  color: ${({ theme }) => theme.textSecondary};

  span {
    display: flex;
    align-items: center;
  }

  strong {
    font-weight: 500;
    color: ${({ theme }) => theme.text};
    margin-left: 0.25rem;
  }
`;

const ItemPrice = styled.div`
  text-align: right;
  min-width: 100px;

  .price {
    font-size: 1.1rem;
    font-weight: 600;
    color: ${({ theme }) => theme.text};
  }

  .quantity {
    font-size: 0.9rem;
    color: ${({ theme }) => theme.textSecondary};
    margin-top: 0.25rem;
  }

  @media (max-width: 640px) {
    text-align: left;
    margin-top: 0.5rem;
  }
`;

const OrderSummary = styled.div`
  background-color: ${({ theme }) => theme.backgroundSecondary};
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
`;

const SummaryHeader = styled.h2`
  font-size: 1.4rem;
  font-weight: 600;
  margin: 0 0 1.5rem 0;
  color: ${({ theme }) => theme.text};
`;

const SummaryRow = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 0.75rem 0;
  border-bottom: 1px solid ${({ theme }) => theme.border};
  font-size: 1rem;

  &:last-of-type {
    border-bottom: none;
    font-weight: 600;
    font-size: 1.2rem;
    color: ${({ theme }) => theme.text};
    padding-top: 1rem;
  }
`;

const SummaryLabel = styled.div`
  color: ${({ theme }) => theme.textSecondary};
`;

const SummaryValue = styled.div`
  font-weight: 500;
  color: ${({ theme }) => theme.text};
`;

const LoadingSpinner = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 5rem 0;

  &:before {
    content: "";
    width: 40px;
    height: 40px;
    border: 4px solid ${({ theme }) => theme.border};
    border-radius: 50%;
    border-top-color: ${({ theme }) => theme.primary};
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;
const SkeletonItemCard = styled.div`
  display: flex;
  padding: 1rem 0;
  border-bottom: 1px solid ${({ theme }) => theme.border};
  animation: pulse 1.5s infinite;
  gap: 1.5rem;

  @keyframes pulse {
    0% { opacity: 1; }
    50% { opacity: 0.4; }
    100% { opacity: 1; }
  }
`;

const SkeletonImage = styled.div`
  width: 100px;
  height: 100px;
  border-radius: 8px;
  background-color: ${({ theme }) => theme.backgroundSecondary || "#e2e8f0"};
`;

const SkeletonText = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const SkeletonLine = styled.div<{ width?: string }>`
  height: 16px;
  width: ${({ width }) => width || "100%"};
  background-color: ${({ theme }) => theme.backgroundSecondary || "#e2e8f0"};
  border-radius: 4px;
`;


const formatDate = (dateString: string) => {
  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };
  return new Date(dateString).toLocaleDateString("en-US", options);
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
};

const OrderDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null);
  const [enrichedItems, setEnrichedItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [address, setAddress] = useState<any | null>(null);

  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        if (!id) return;

        const data = await getOrderById(parseInt(id));
        setOrderDetails(data);
        if (data.order?.address_id) {
          const addressData = await getAddressById(data.order.address_id);
          setAddress(addressData);
        }
        const enriched = await Promise.all(
          data.order_items.map(async (item: OrderItem) => {
            const productInfo = await getProducts({
              product_id: item.product_id,
            });
            const images = await getProductImages(item.product_id);
            const variants = await getProductVariants(item.product_id);

            const variant =
              variants?.find((v: any) => v.variant_id === item.variant_id) ||
              variants?.[0] ||
              {};

            return {
              ...item,
              productName: productInfo?.name || `Product #${item.product_id}`,
              productImage: images?.[0]?.image_base64
                ? `data:image/jpeg;base64,${images[0].image_base64}`
                : "/api/placeholder/100/100",
              color: variant.color || "N/A",
              size: variant.size || "N/A",
            };
          })
        );

        setEnrichedItems(enriched);
      } catch (error) {
        console.error("Failed to fetch order details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetails();
  }, [id]);

  if (loading) {
    return (
      <PageContainer>
        <BackButton onClick={() => navigate("/profile/orders")}>
          <ArrowBack style={{ marginRight: "0.5rem" }} /> Back to Orders
        </BackButton>

        <ItemsContainer>
          <ItemsList>
            {[1, 2, 3].map((i) => (
              <SkeletonItemCard key={i}>
                <SkeletonImage />
                <SkeletonText>
                  <SkeletonLine width="60%" />
                  <SkeletonLine width="40%" />
                </SkeletonText>
              </SkeletonItemCard>
            ))}
          </ItemsList>
        </ItemsContainer>
      </PageContainer>
    );
  }

  if (!orderDetails) {
    return (
      <PageContainer>
        <BackButton onClick={() => navigate("/profile/orders")}>
          <ArrowBack style={{ marginRight: "0.5rem" }} /> Back to Orders
        </BackButton>

        <InfoCard style={{ textAlign: "center", padding: "3rem 2rem" }}>
          <h2 style={{ color: "#334155", marginBottom: "0.5rem" }}>Order Not Found</h2>
          <p style={{ color: "#64748b", fontSize: "1rem" }}>
            We couldn’t find any order
          </p>
        </InfoCard>
      </PageContainer>
    );
  }


  const { order } = orderDetails;

  return (
    <PageContainer>
      <BackButton onClick={() => navigate("/profile/orders")}>
        <ArrowBack style={{ marginRight: "0.5rem" }} /> Back to Orders
      </BackButton>

      <OrderHeader>
        <OrderTitle>
          <h1>Order Details</h1>
          <p>Placed on {formatDate(order.order_date)}</p>
        </OrderTitle>
        <OrderMeta>
          <OrderId>Order #{order.order_id}</OrderId>
          <OrderStatusBadge
            status={
              order.status as "pending" | "shipped" | "delivered" | "cancelled"
            }
          >
            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
          </OrderStatusBadge>
        </OrderMeta>
      </OrderHeader>

      <InfoCards>
        <InfoCard>
          <InfoCardHeader>
            <LocalShipping />
            <h3>Shipping Information</h3>
          </InfoCardHeader>
          <InfoCardContent>
            <p>
              <strong>Tracking Number:</strong> {order.tracking_number}
            </p>
            <p>
              <strong>Status:</strong>{" "}
              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
            </p>
            {address ? (
              <p>
                <strong>Address:</strong> {address.address_line1},{" "}
                {address.city}, {address.state}, {address.postal_code},{" "}
                {address.country}
              </p>
            ) : (
              <p>
                <strong>Address ID:</strong> {order.address_id}
              </p>
            )}
          </InfoCardContent>
        </InfoCard>

        <InfoCard>
          <InfoCardHeader>
            <PaymentOutlined />
            <h3>Payment Details</h3>
          </InfoCardHeader>
          <InfoCardContent>
            <p>
              <strong>Method:</strong>{" "}
              {order.payment_method
                .replace("_", " ")
                .replace(/\b\w/g, (l) => l.toUpperCase())}
            </p>
            <p>
              <strong>Amount:</strong> {formatCurrency(order.total_amount)}
            </p>
            <p>
              <strong>Status:</strong>{" "}
              {order.status === "cancelled" ? "Refunded" : "Paid"}
            </p>
          </InfoCardContent>
        </InfoCard>
      </InfoCards>

      <ItemsContainer>
        <ItemsHeader>Order Items</ItemsHeader>
        <ItemsList>
          {enrichedItems.map((item) => (
            <ItemCard key={item.item_id}>
              <ItemImage>
                <img src={item.productImage} alt={item.productName} />
              </ItemImage>
              <ItemDetails>
                <ItemName>{item.productName}</ItemName>
                <ItemMeta>
                  {item.color !== "N/A" && (
                    <span>
                      Color: <strong>{item.color}</strong>
                    </span>
                  )}
                  {item.size !== "N/A" && (
                    <span>
                      Size: <strong>{item.size}</strong>
                    </span>
                  )}
                </ItemMeta>
              </ItemDetails>
              <ItemPrice>
                <div className="price">
                  {formatCurrency(item.price / item.quantity)}
                </div>
                <div className="quantity">Qty: {item.quantity}</div>
              </ItemPrice>
            </ItemCard>
          ))}
        </ItemsList>
      </ItemsContainer>

      <OrderSummary>
        <SummaryHeader>Order Summary</SummaryHeader>
        <SummaryRow>
          <SummaryLabel>Subtotal</SummaryLabel>
          <SummaryValue>{formatCurrency(order.total_amount)}</SummaryValue>
        </SummaryRow>
        <SummaryRow>
          <SummaryLabel>Shipping</SummaryLabel>
          <SummaryValue>Free</SummaryValue>
        </SummaryRow>
        <SummaryRow>
          <SummaryLabel>Tax</SummaryLabel>
          <SummaryValue>Included</SummaryValue>
        </SummaryRow>
        <SummaryRow>
          <SummaryLabel>Total</SummaryLabel>
          <SummaryValue>{formatCurrency(order.total_amount)}</SummaryValue>
        </SummaryRow>
      </OrderSummary>
    </PageContainer>
  );
};

export default OrderDetailsPage;
