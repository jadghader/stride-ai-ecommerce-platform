import React, { useState, useEffect } from "react";
import styled, { keyframes } from "styled-components";
import { getUserOrders, cancelOrder } from "../config/orderApi";
import { format } from "date-fns";
import { Snackbar, Alert } from "@mui/material"; // Import Snackbar, Alert, and IconButton from MUI
import OrderDetailsButton from "../components/OrderDetailsButton";

interface OrderData {
  address_id: number;
  order_id: number;
  user_id: number;
  status: "pending" | "shipped" | "delivered" | "cancelled"; // Explicitly define the status as a union type
  payment_method: string;
  order_date: Date;
  total_amount: number;
  tracking_number: string;
}

interface OrderStatusBadgeProps {
  status: "pending" | "shipped" | "delivered" | "cancelled"; // Define allowed status values
}

// Styled Components
const OrdersContainer = styled.div`
  padding: 2rem;
  max-width: 900px;
  margin: 0 auto;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
`;

const Title = styled.h2`
  font-size: 1.8rem;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
  margin: 0;
`;

const OrderCount = styled.span`
  background-color: ${({ theme }) => theme.buttonPrimary};
  color: white;
  border-radius: 1rem;
  padding: 0.25rem 0.75rem;
  font-size: 0.9rem;
  font-weight: 500;
`;

const OrderList = styled.div`
  display: flex;
  flex-wrap: wrap; /* Allow items to wrap into rows */
  gap: 1.5rem;
  justify-content: space-between; /* Distribute items across rows */
`;

const OrderCard = styled.div`
  background-color: ${({ theme }) => theme.backgroundSecondary};
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  width: calc(50% - 0.75rem); /* Set the width to 50% minus the gap space */
  box-sizing: border-box; /* Ensure padding doesn't affect the width calculation */

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
  }

  &:active {
    transform: translateY(0);
  }

  @media (max-width: 768px) {
    width: 100%; /* Make cards full width on mobile */
  }
`;

const OrderHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid ${({ theme }) => theme.border};
`;

const OrderNumber = styled.div`
  font-weight: 600;
  font-size: 1.1rem;
  color: ${({ theme }) => theme.text};
`;

const OrderTrackingNumber = styled.div`
  font-size: 0.85rem;
  color: ${({ theme }) => theme.textSecondary};
`;

const OrderDate = styled.div`
  font-size: 0.9rem;
  color: ${({ theme }) => theme.textSecondary};
`;

const OrderDetails = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
`;

const OrderDetail = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

const DetailLabel = styled.div`
  font-size: 0.8rem;
  color: ${({ theme }) => theme.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.05em;
`;

const DetailValue = styled.div`
  font-size: 1rem;
  color: ${({ theme }) => theme.text};
  font-weight: 500;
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

const ActionButtons = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1rem;
`;

const Button = styled.button`
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:focus {
    outline: none;
    box-shadow: 0 0 0 2px ${({ theme }) => theme.primary + "40"};
  }
`;

const CancelButton = styled(Button)`
  border: none;
  background-color: ${({ theme }) => theme.errorBackground};
  color: ${({ theme }) => theme.errorText};

  &:hover {
    background-color: ${({ theme }) => theme.errorHoverBackground};
  }
`;

const EmptyOrders = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
  background-color: ${({ theme }) => theme.backgroundSecondary};
  border-radius: 12px;
  text-align: center;
`;

const EmptyOrdersIcon = styled.div`
  font-size: 3rem;
  margin-bottom: 1rem;
  color: ${({ theme }) => theme.textSecondary};
`;

const EmptyOrdersText = styled.p`
  color: ${({ theme }) => theme.textSecondary};
  font-size: 1.1rem;
  margin-bottom: 1.5rem;
`;

const SkeletonContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;
const shimmer = keyframes`
  0% {
    background-position: -400px 0;
  }
  100% {
    background-position: 400px 0;
  }
`;
const SkeletonCard = styled.div`
  background: linear-gradient(
    90deg,
    ${({ theme }) => theme.backgroundSecondary} 25%,
    ${({ theme }) => theme.background} 50%,
    ${({ theme }) => theme.backgroundSecondary} 75%
  );
  background-size: 800px 100%;
  animation: ${shimmer} 1.6s infinite linear;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

// Skeleton elements inside the card
const SkeletonLine = styled.div`
  background-color: #dcdcdc;
  height: 20px;
  border-radius: 4px;
  margin-bottom: 0.5rem;
`;

// Skeleton for OrderDetails grid
const SkeletonOrderDetails = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
`;

// Skeleton for each detail (Payment method, total, etc.)
const SkeletonDetail = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

const SkeletonProfileOrders = () => {
  return (
    <SkeletonContainer>
      {Array(5) // Create 5 skeleton cards to simulate loading
        .fill(null)
        .map((_, index) => (
          <SkeletonCard key={index}>
            <SkeletonLine style={{ width: "50%" }} />
            <SkeletonLine style={{ width: "80%" }} />
            <SkeletonOrderDetails>
              <SkeletonDetail>
                <SkeletonLine style={{ width: "70%" }} />
                <SkeletonLine />
              </SkeletonDetail>
              <SkeletonDetail>
                <SkeletonLine style={{ width: "60%" }} />
                <SkeletonLine />
              </SkeletonDetail>
              <SkeletonDetail>
                <SkeletonLine style={{ width: "50%" }} />
                <SkeletonLine />
              </SkeletonDetail>
            </SkeletonOrderDetails>
          </SkeletonCard>
        ))}
    </SkeletonContainer>
  );
};

const formatDate = (dateString: Date | string) => {
  try {
    const date = new Date(dateString);
    return format(date, "MMM d, yyyy • h:mm a");
  } catch (e) {
    return String(dateString); // Ensure it returns a string
  }
};

const formatCurrency = (amount: any) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
};

const ProfileOrders = () => {
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState<number | null>(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">(
    "success"
  );
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const ordersData = await getUserOrders();
        setOrders(ordersData);
      } catch (error) {
        console.error("Failed to fetch orders", error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const handleCancelOrder = async (orderId: number) => {
    try {
      setCancelling(orderId);
      await cancelOrder(orderId);
      const ordersData = await getUserOrders();
      setOrders(ordersData);
      setSnackbarMessage("Order cancelled successfully!");
      setSnackbarSeverity("success");
      setSnackbarOpen(true);
    } catch (error: any) {
      console.error("Failed to cancel order", error);
      setSnackbarMessage(
        error?.message || "Failed to cancel the order. Please try again."
      );
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    } finally {
      setCancelling(null);
    }
  };

  return (
    <OrdersContainer>
      <Header>
        <Title>My Orders</Title>
        <OrderCount>{orders.length} Orders</OrderCount>
      </Header>

      {loading ? (
        <SkeletonProfileOrders />
      ) : orders.length === 0 ? (
        <EmptyOrders>
          <EmptyOrdersIcon>🛒</EmptyOrdersIcon>
          <EmptyOrdersText>You have no orders yet.</EmptyOrdersText>
        </EmptyOrders>
      ) : (
        <OrderList>
          {orders.map((order) => (
            <OrderCard key={order.order_id}>
              <OrderHeader>
                <OrderNumber>Order #{order.order_id}</OrderNumber>
                <OrderTrackingNumber>
                  Tracking: {order.tracking_number}
                </OrderTrackingNumber>
              </OrderHeader>
              <OrderDetails>
                <OrderDetail>
                  <OrderDate>{formatDate(order.order_date)}</OrderDate>
                </OrderDetail>
                <OrderDetail>
                  <DetailValue>
                    <OrderStatusBadge
                      status={
                        order.status as
                          | "pending"
                          | "shipped"
                          | "delivered"
                          | "cancelled"
                      }
                    >
                      {order.status.charAt(0).toUpperCase() +
                        order.status.slice(1)}
                    </OrderStatusBadge>
                  </DetailValue>
                </OrderDetail>
              </OrderDetails>
              <OrderDetails>
                <OrderDetail>
                  <DetailLabel>Amount</DetailLabel>
                  <DetailValue>
                    {formatCurrency(order.total_amount)}
                  </DetailValue>
                </OrderDetail>
              </OrderDetails>
              <ActionButtons>
                {order.status !== "cancelled" && (
                  <CancelButton
                    onClick={() => handleCancelOrder(order.order_id)}
                    disabled={cancelling === order.order_id}
                  >
                    {cancelling === order.order_id
                      ? "Cancelling..."
                      : "Cancel Order"}
                  </CancelButton>
                )}
                <OrderDetailsButton orderId={order.order_id} />
              </ActionButtons>
            </OrderCard>
          ))}
        </OrderList>
      )}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity={snackbarSeverity}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </OrdersContainer>
  );
};

export default ProfileOrders;
