import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { getAllOrders } from "../config/orderApi"; // Adjust path as needed

// Icons
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import InventoryIcon from "@mui/icons-material/Inventory";
import CancelIcon from "@mui/icons-material/Cancel";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PendingIcon from "@mui/icons-material/Pending";
import RefreshIcon from "@mui/icons-material/Refresh";
interface OrderItem {
  quantity: number;
  order_id: number;
  product_id: number;
  variant_id: number;
  price: number;
  item_id: number;
}
type OrderByDate = {
  [date: string]: {
    date: string;
    revenue: number;
    orders: number;
  };
};
interface OrderData {
  order: {
    order_id: number;
    user_id: number;
    status: string;
    payment_method: string;
    address_id: number;
    order_date: Date;
    tracking_number: string;
    total_amount: number;
  };
  items: OrderItem[];
}

// Dashboard Container and Layout
const DashboardContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
`;

const Title = styled.h1`
  color: ${({ theme }) => theme.text};
  font-size: 1.75rem;
  font-weight: 600;
  margin: 0;
`;

const RefreshButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  background: ${({ theme }) => theme.buttonPrimary || "#f3f4f6"};
  color: white;
  border: none;
  border-radius: 8px;
  padding: 8px 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${({ theme }) => theme.buttonSecondary || "#e5e7eb"};
  }
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
`;

const StatCard = styled.div`
  background: ${({ theme }) => theme.cardBackground || "#ffffff"};
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  transition: transform 0.2s ease, box-shadow 0.2s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
`;

const StatHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
`;

const StatTitle = styled.h3`
  color: ${({ theme }) => theme.textSecondary || "#6b7280"};
  font-size: 0.875rem;
  font-weight: 500;
  margin: 0;
  text-transform: uppercase;
`;

interface StatIconWrapperProps {
  $color?: string;
}

const StatIconWrapper = styled.div<StatIconWrapperProps>`
  background: ${({ theme, $color }) => ($color ? $color : theme.primary)};
  color: white;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const StatValue = styled.div`
  color: ${({ theme }) => theme.text};
  font-size: 1.75rem;
  font-weight: 600;
  margin-bottom: 4px;
`;

interface ChartCardProps {
  $fullHeight?: boolean;
}

const ChartCard = styled.div<ChartCardProps>`
  background: ${({ theme }) => theme.cardBackground || "#ffffff"};
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  height: ${({ $fullHeight }) => ($fullHeight ? "auto" : "400px")};
`;

const ChartTitle = styled.h2`
  color: ${({ theme }) => theme.text};
  font-size: 1.125rem;
  font-weight: 600;
  margin: 0 0 16px 0;
`;

const TableCard = styled(ChartCard)`
  overflow-x: auto;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const TableHead = styled.thead`
  background: ${({ theme }) => theme.backgroundSecondary || "#f9fafb"};
`;

const TableRow = styled.tr`
  border-bottom: 1px solid ${({ theme }) => theme.border || "#e5e7eb"};

  &:last-child {
    border-bottom: none;
  }
`;

const TableHeader = styled.th`
  padding: 12px 16px;
  text-align: left;
  font-weight: 500;
  font-size: 0.875rem;
  color: ${({ theme }) => theme.textSecondary || "#6b7280"};
`;

const TableCell = styled.td`
  padding: 16px;
  font-size: 0.875rem;
  color: ${({ theme }) => theme.text};
`;
interface StatusBadgeInterface {
  $status?: string;
}
const StatusBadge = styled.span<StatusBadgeInterface>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 500;

  ${({ $status, theme }) => {
    if ($status === "completed") {
      return `
        background-color: ${theme.successBackground || "#d1fae5"};
        color: ${theme.successText || "#065f46"};
      `;
    } else if ($status === "pending") {
      return `
        background-color: ${theme.warningBackground || "#fef3c7"};
        color: ${theme.warningText || "#92400e"};
      `;
    } else if ($status === "cancelled") {
      return `
        background-color: ${theme.errorBackground || "#fee2e2"};
        color: ${theme.errorText || "#b91c1c"};
      `;
    } else {
      return `
        background-color: ${theme.infoBackground || "#dbeafe"};
        color: ${theme.infoText || "#1e40af"};
      `;
    }
  }}
`;

const NoData = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: ${({ theme }) => theme.textMuted || "#9ca3af"};
  font-size: 0.875rem;
`;

const LoadingSpinner = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;

  &:after {
    content: "";
    width: 32px;
    height: 32px;
    border: 4px solid ${({ theme }) => theme.border || "#e5e7eb"};
    border-top-color: ${({ theme }) => theme.primary || "#3b82f6"};
    border-radius: 50%;
    animation: spin 1s ease-in-out infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;

// Helper function to format currency
const formatCurrency = (amount: any) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

// Helper function to format date
const formatDate = (dateString: Date) => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

const AdminDashboard = () => {
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await getAllOrders();
      setOrders(data || []);
      setError(null);
    } catch (err: any) {
      console.log("Failed to fetch orders:", err);
      setError("Failed to load order data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const calculateMetrics = () => {
    if (!orders || orders.length === 0) {
      return {
        totalRevenue: 0,
        totalOrders: 0,
        averageOrderValue: 0,
        totalItems: 0,
        statusCounts: { completed: 0, processing: 0, cancelled: 0, pending: 0 },
        dailyRevenue: [],
        ordersByStatus: [],
        recentOrders: [],
      };
    }

    // ❗ Filter out cancelled orders
    const validOrders = orders.filter(
      (order) => order.order.status !== "cancelled"
    );

    const totalRevenue = validOrders.reduce(
      (sum, order) => sum + order.order.total_amount,
      0
    );

    const totalOrders = validOrders.length;

    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    const totalItems = validOrders.reduce((sum, order) => {
      return (
        sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0)
      );
    }, 0);

    const statusCounts = orders.reduce(
      (counts: { [key: string]: number }, order) => {
        const status = order.order.status;
        counts[status] = (counts[status] || 0) + 1;
        return counts;
      },
      { completed: 0, processing: 0, cancelled: 0, pending: 0 }
    );

    const ordersByDate = validOrders.reduce((acc: OrderByDate, order) => {
      const date = new Date(order.order.order_date).toLocaleDateString();
      if (!acc[date]) {
        acc[date] = { date, revenue: 0, orders: 0 };
      }
      acc[date].revenue += order.order.total_amount;
      acc[date].orders += 1;
      return acc;
    }, {});

    const dailyRevenue = (
      Object.values(ordersByDate) as {
        date: string;
        revenue: number;
        orders: number;
      }[]
    ).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const ordersByStatus = Object.entries(statusCounts).map(
      ([status, count]) => ({
        name: status.charAt(0).toUpperCase() + status.slice(1),
        value: count,
      })
    );

    const recentOrders = [...orders]
      .sort(
        (a, b) =>
          new Date(b.order.order_date).getTime() -
          new Date(a.order.order_date).getTime()
      )
      .slice(0, 5);

    return {
      totalRevenue,
      totalOrders,
      averageOrderValue,
      totalItems,
      statusCounts,
      dailyRevenue,
      ordersByStatus,
      recentOrders,
    };
  };

  const metrics = calculateMetrics();

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircleIcon fontSize="small" />;
      case "processing":
        return <PendingIcon fontSize="small" />;
      case "cancelled":
        return <CancelIcon fontSize="small" />;
      default:
        return <PendingIcon fontSize="small" />;
    }
  };

  return (
    <DashboardContainer>
      <Header>
        <Title>Dashboard Overview</Title>
        <RefreshButton onClick={fetchOrders}>
          <RefreshIcon fontSize="small" />
          Refresh Data
        </RefreshButton>
      </Header>

      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <NoData>{error}</NoData>
      ) : (
        <>
          <StatsGrid>
            <StatCard>
              <StatHeader>
                <StatTitle>Total Revenue</StatTitle>
                <StatIconWrapper>
                  <AttachMoneyIcon />
                </StatIconWrapper>
              </StatHeader>
              <StatValue>{formatCurrency(metrics.totalRevenue)}</StatValue>
            </StatCard>

            <StatCard>
              <StatHeader>
                <StatTitle>Total Orders</StatTitle>
                <StatIconWrapper $color="#8884d8">
                  <ShoppingCartIcon />
                </StatIconWrapper>
              </StatHeader>
              <StatValue>{metrics.totalOrders}</StatValue>
            </StatCard>

            <StatCard>
              <StatHeader>
                <StatTitle>Average Order Value</StatTitle>
                <StatIconWrapper $color="#00C49F">
                  <AttachMoneyIcon />
                </StatIconWrapper>
              </StatHeader>
              <StatValue>{formatCurrency(metrics.averageOrderValue)}</StatValue>
            </StatCard>

            <StatCard>
              <StatHeader>
                <StatTitle>Total Items Sold</StatTitle>
                <StatIconWrapper $color="#FF8042">
                  <InventoryIcon />
                </StatIconWrapper>
              </StatHeader>
              <StatValue>{metrics.totalItems}</StatValue>
            </StatCard>
          </StatsGrid>

          <TableCard $fullHeight>
            <ChartTitle>Recent Orders</ChartTitle>
            {metrics.recentOrders.length > 0 ? (
              <Table>
                <TableHead>
                  <TableRow>
                    <TableHeader>Order ID</TableHeader>
                    <TableHeader>Date</TableHeader>
                    <TableHeader>Customer</TableHeader>
                    <TableHeader>Amount</TableHeader>
                    <TableHeader>Items</TableHeader>
                    <TableHeader>Status</TableHeader>
                    <TableHeader>Tracking</TableHeader>
                  </TableRow>
                </TableHead>
                <tbody>
                  {metrics.recentOrders.map((orderData) => {
                    const order = orderData.order;
                    const itemCount = orderData.items.reduce(
                      (sum, item) => sum + item.quantity,
                      0
                    );

                    return (
                      <TableRow key={order.order_id}>
                        <TableCell>#{order.order_id}</TableCell>
                        <TableCell>{formatDate(order.order_date)}</TableCell>
                        <TableCell>User #{order.user_id}</TableCell>
                        <TableCell>
                          {formatCurrency(order.total_amount)}
                        </TableCell>
                        <TableCell>{itemCount} items</TableCell>
                        <TableCell>
                          <StatusBadge $status={order.status}>
                            {getStatusIcon(order.status)}
                            {order.status.charAt(0).toUpperCase() +
                              order.status.slice(1)}
                          </StatusBadge>
                        </TableCell>
                        <TableCell>{order.tracking_number}</TableCell>
                      </TableRow>
                    );
                  })}
                </tbody>
              </Table>
            ) : (
              <NoData>No recent orders available</NoData>
            )}
          </TableCard>
        </>
      )}
    </DashboardContainer>
  );
};

export default AdminDashboard;
