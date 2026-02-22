import React from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import { Visibility } from "@mui/icons-material";


// Styled Components
const ViewButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem 1rem;
  background-color: ${({ theme }) =>
    theme.primary + "08"}; // Very light primary color
  color: ${({ theme }) => theme.primary};
  border: 1px solid ${({ theme }) => theme.primary + "20"}; // Light border
  border-radius: 6px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme.primary + "15"};
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
    transform: translateY(-1px);
  }

  &:active {
    transform: translateY(0);
  }

  &:focus {
    outline: none;
    box-shadow: 0 0 0 2px ${({ theme }) => theme.primary + "40"};
  }

  svg {
    margin-right: 0.5rem;
    font-size: 1.1rem;
  }

  // Media Query for mobile devices
  @media (max-width: 768px) {
    padding: 0.5rem;
    font-size: 1.2rem;
    svg {
      margin-right: 0;
      font-size: 1.5rem; // Increase the icon size for mobile
    }
    span {
      display: none; // Hide the text on mobile
    }
  }
`;

const Text = styled.span``; // To hold the text part of the button

interface OrderDetailsButtonProps {
  orderId: number;
}

const OrderDetailsButton: React.FC<OrderDetailsButtonProps> = ({ orderId }) => {
  const navigate = useNavigate();

  return (
    <ViewButton
      onClick={() => navigate(`/profile/order/${orderId}`)}
      aria-label="View Order Details"
    >
      <Visibility />
      <Text>View Details</Text> {/* The text is now wrapped inside a span */}
    </ViewButton>
  );
};

export default OrderDetailsButton;
