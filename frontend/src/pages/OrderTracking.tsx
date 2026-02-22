import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import styled from "styled-components";
import { trackOrder } from "../config/orderApi";
import {
  Search,
  LocalShipping,
  CheckCircle,
  Cancel,
  QueryBuilder,
  Timeline,
  ArrowBack,
} from "@mui/icons-material";

// Types
interface TrackingInfo {
  tracking_number: string;
  status: string;
  order_id: number;
  placed_on: string;
}

// Styled Components
const PageContainer = styled.div`
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
`;

const Header = styled.div`
  margin-bottom: 2rem;
  text-align: center;
`;

const Title = styled.h1`
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  color: ${({ theme }) => theme.text};
`;

const Subtitle = styled.p`
  font-size: 1rem;
  color: ${({ theme }) => theme.textSecondary};
`;

const TrackingCard = styled.div`
  background-color: ${({ theme }) => theme.backgroundSecondary};
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  overflow: hidden;
`;

const TrackingSearch = styled.div`
  padding: 2rem;
  background-color: ${({ theme }) => theme.primary + "08"};
  border-bottom: 1px solid ${({ theme }) => theme.border};
`;

const SearchForm = styled.form`
  display: flex;
  max-width: 600px;
  margin: 0 auto;

  @media (max-width: 600px) {
    flex-direction: column;
  }
`;

const SearchInput = styled.input`
  flex: 1;
  padding: 1rem 1.5rem;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 8px 0 0 8px;
  font-size: 1rem;
  outline: none;
  transition: all 0.2s ease;

  &:focus {
    border-color: ${({ theme }) => theme.primary};
    box-shadow: 0 0 0 2px ${({ theme }) => theme.primary + "20"};
  }

  @media (max-width: 600px) {
    border-radius: 8px;
    margin-bottom: 1rem;
  }
`;

const SearchButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem 1.5rem;
  background-color: ${({ theme }) => theme.buttonPrimary};
  color: white;
  border: none;
  border-radius: 0 8px 8px 0;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme.buttonHoverPrimary};
  }

  svg {
    margin-right: 0.5rem;
  }

  @media (max-width: 600px) {
    border-radius: 8px;
  }
`;

const TrackingDetails = styled.div`
  padding: 2rem;
`;

const TrackingNumber = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 2rem;

  span {
    font-size: 1.2rem;
    font-weight: 600;
    color: ${({ theme }) => theme.text};
    margin-right: 0.5rem;
  }

  code {
    font-family: monospace;
    font-size: 1.1rem;
    color: ${({ theme }) => theme.primary};
    background-color: ${({ theme }) => theme.primary + "10"};
    padding: 0.25rem 0.5rem;
    border-radius: 4px;
  }
`;

const StatusContainer = styled.div`
  margin-bottom: 2rem;
`;

const StatusHeader = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 1rem;

  h2 {
    font-size: 1.4rem;
    font-weight: 600;
    color: ${({ theme }) => theme.text};
    margin: 0;
  }
`;

const StatusBadge = styled.div<{ status: string }>`
  display: flex;
  align-items: center;
  padding: 0.5rem 1rem;
  border-radius: 2rem;
  margin-left: 1rem;
  font-size: 0.9rem;
  font-weight: 500;
  color: white;

  background-color: ${({ status }) => {
    switch (status) {
      case "pending":
        return "#f39c12"; // Warning
      case "shipped":
        return "#3498db"; // Info
      case "delivered":
        return "#2ecc71"; // Success
      case "cancelled":
        return "#e74c3c"; // Error
      default:
        return "#7f8c8d"; // Secondary
    }
  }};

  svg {
    margin-right: 0.5rem;
  }
`;

const TrackingTimeline = styled.div`
  position: relative;
  margin-top: 3rem;
  padding-left: 2rem;

  &::before {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    left: 8px;
    width: 2px;
    background-color: ${({ theme }) => theme.border};
  }
`;

const TimelineEvent = styled.div<{ active: boolean }>`
  position: relative;
  margin-bottom: 2rem;

  &:last-child {
    margin-bottom: 0;
  }

  &::before {
    content: "";
    position: absolute;
    left: -2rem;
    top: 0;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background-color: ${({ active, theme }) =>
      active ? theme.primary : theme.border};
    border: 2px solid white;
    box-shadow: 0 0 0 2px
      ${({ active, theme }) => (active ? theme.primary + "30" : "transparent")};
  }
`;

const EventHeader = styled.div<{ active: boolean }>`
  font-weight: 600;
  font-size: 1.1rem;
  color: ${({ active, theme }) =>
    active ? theme.primary : theme.textSecondary};
  margin-bottom: 0.25rem;
`;

const EventDate = styled.div`
  font-size: 0.9rem;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 0.5rem;
`;

const EventDescription = styled.div`
  font-size: 1rem;
  color: ${({ theme }) => theme.text};
`;

const NoTracking = styled.div`
  text-align: center;
  padding: 3rem 2rem;
`;

const NoTrackingIcon = styled.div`
  font-size: 3rem;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 1rem;
`;

const NoTrackingText = styled.h3`
  font-size: 1.2rem;
  font-weight: 500;
  color: ${({ theme }) => theme.text};
  margin-bottom: 1rem;
`;

const NoTrackingSubtext = styled.p`
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 2rem;
`;

const BackToShopButton = styled.button`
  display: inline-flex;
  align-items: center;
  padding: 0.75rem 1.5rem;
  background-color: ${({ theme }) => theme.buttonPrimary};
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme.buttonHoverPrimary};
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }

  svg {
    margin-right: 0.5rem;
  }
`;

const LoadingSpinner = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 3rem;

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

const OrderDetailsLink = styled.a`
  display: inline-flex;
  align-items: center;
  margin-top: 1.5rem;
  color: ${({ theme }) => theme.buttonPrimary};
  font-weight: 500;
  text-decoration: none;
  transition: color 0.2s ease;

  &:hover {
    color: ${({ theme }) => theme.buttonHoverPrimary};
    text-decoration: underline;
  }

  svg {
    margin-left: 0.5rem;
  }
`;

// Helper function to format date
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

// Helper to get status icon
const StatusIcon = ({ status }: { status: string }) => {
  switch (status) {
    case "pending":
      return <QueryBuilder />;
    case "shipped":
      return <LocalShipping />;
    case "delivered":
      return <CheckCircle />;
    case "cancelled":
      return <Cancel />;
    default:
      return <QueryBuilder />;
  }
};

// Main component
const OrderTracking: React.FC = () => {
  const { trackingNumber: urlTrackingNumber } = useParams<{
    trackingNumber: string;
  }>();
  const navigate = useNavigate();
  const [inputTrackingNumber, setInputTrackingNumber] = useState<string>("");
  const [trackingInfo, setTrackingInfo] = useState<TrackingInfo | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (urlTrackingNumber) {
      fetchTrackingInfo(urlTrackingNumber);
    }
  }, [urlTrackingNumber]);

  const fetchTrackingInfo = async (trackingNum: string) => {
    setLoading(true);
    setError(null);

    try {
      const data = await trackOrder(trackingNum);

      if (data) {
        setTrackingInfo(data);
        if (!urlTrackingNumber) {
          navigate(`/tracking/${trackingNum}`, { replace: true });
        }
      } else {
        setError("No tracking information found for this number.");
        setTrackingInfo(null);
      }
    } catch (err) {
      setError(
        "Unable to retrieve tracking information. Please check the tracking number and try again."
      );
      setTrackingInfo(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputTrackingNumber.trim()) {
      fetchTrackingInfo(inputTrackingNumber.trim());
    }
  };

  // Generate timeline based on status
  const getTimeline = (status: string, placedOn: string) => {
    const timeline = [
      {
        title: "Order Placed",
        description: "Your order has been received and is being processed.",
        date: placedOn,
        active: true,
      },
      {
        title: "Order Processing",
        description: "Your order is being prepared for shipping.",
        date: "",
        active: status !== "cancelled",
      },
      {
        title: "Order Shipped",
        description: "Your order has been shipped and is on its way.",
        date: "",
        active: status === "shipped" || status === "delivered",
      },
      {
        title: "Order Delivered",
        description: "Your order has been delivered successfully.",
        date: "",
        active: status === "delivered",
      },
    ];

    // If order is cancelled, add cancelled event
    if (status === "cancelled") {
      return [
        timeline[0],
        {
          title: "Order Cancelled",
          description: "This order has been cancelled.",
          date: "",
          active: true,
        },
      ];
    }

    return timeline;
  };

  return (
    <PageContainer>
      <Header>
        <Title>Order Tracking</Title>
        <Subtitle>
          Track the status of your order with the tracking number
        </Subtitle>
      </Header>

      <TrackingCard>
        <TrackingSearch>
          <SearchForm onSubmit={handleSubmit}>
            <SearchInput
              type="text"
              placeholder="Enter your tracking number"
              value={inputTrackingNumber}
              onChange={(e) => setInputTrackingNumber(e.target.value)}
              required
            />
            <SearchButton type="submit">
              <Search /> Track Order
            </SearchButton>
          </SearchForm>
        </TrackingSearch>

        <TrackingDetails>
          {loading ? (
            <LoadingSpinner />
          ) : error ? (
            <NoTracking>
              <NoTrackingIcon>❓</NoTrackingIcon>
              <NoTrackingText>Tracking Information Not Found</NoTrackingText>
              <NoTrackingSubtext>{error}</NoTrackingSubtext>
              <BackToShopButton onClick={() => navigate("/")}>
                <ArrowBack /> Back to Shop
              </BackToShopButton>
            </NoTracking>
          ) : trackingInfo ? (
            <>
              <TrackingNumber>
                <span>Tracking Number:</span>
                <code>{trackingInfo.tracking_number}</code>
              </TrackingNumber>

              <StatusContainer>
                <StatusHeader>
                  <h2>Order Status</h2>
                  <StatusBadge status={trackingInfo.status}>
                    <StatusIcon status={trackingInfo.status} />
                    {trackingInfo.status.charAt(0).toUpperCase() +
                      trackingInfo.status.slice(1)}
                  </StatusBadge>
                </StatusHeader>

                <TrackingTimeline>
                  {getTimeline(trackingInfo.status, trackingInfo.placed_on).map(
                    (event, index) => (
                      <TimelineEvent key={index} active={event.active}>
                        <EventHeader active={event.active}>
                          {event.title}
                        </EventHeader>
                        {event.date && (
                          <EventDate>{formatDate(event.date)}</EventDate>
                        )}
                        <EventDescription>{event.description}</EventDescription>
                      </TimelineEvent>
                    )
                  )}
                </TrackingTimeline>
              </StatusContainer>

              {trackingInfo.order_id && (
                <OrderDetailsLink
                  href={`/profile/order/${trackingInfo.order_id}`}
                >
                  View order details <Timeline />
                </OrderDetailsLink>
              )}
            </>
          ) : urlTrackingNumber ? (
            <NoTracking>
              <NoTrackingIcon>❓</NoTrackingIcon>
              <NoTrackingText>No Tracking Information Found</NoTrackingText>
              <NoTrackingSubtext>
                The tracking number you provided doesn't match any orders in our
                system.
              </NoTrackingSubtext>
              <BackToShopButton onClick={() => navigate("/")}>
                <ArrowBack /> Back to Shop
              </BackToShopButton>
            </NoTracking>
          ) : (
            <NoTracking>
              <NoTrackingIcon>🔍</NoTrackingIcon>
              <NoTrackingText>Enter Your Tracking Number</NoTrackingText>
              <NoTrackingSubtext>
                Enter your tracking number above to check the current status of
                your order.
              </NoTrackingSubtext>
            </NoTracking>
          )}
        </TrackingDetails>
      </TrackingCard>
    </PageContainer>
  );
};

export default OrderTracking;
