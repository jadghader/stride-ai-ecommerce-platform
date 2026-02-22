import React, { useEffect } from "react";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";

// Styled Components
const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background-color: ${({ theme }) => theme.background};
  padding: 2rem;
`;

const Card = styled.div`
  background-color: ${({ theme }) => theme.background};
  border-radius: 1rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  padding: 2rem;
  max-width: 500px;
  width: 100%;
  text-align: center;
`;


const Title = styled.h1`
  color: ${({ theme }) => theme.text};
  font-size: 1.5rem;
  margin-bottom: 1.5rem;
`;

const Paragraph = styled.p`
  color: ${({ theme }) => theme.text};
  line-height: 1.6;
  margin-bottom: 1.5rem;
`;

const EmailVerification: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/");
    }, 3000);

    return () => clearTimeout(timer);
  }, [navigate]);
  return (
    <Container>
      <Card>
        <Title>Verify Your Email Address</Title>

        <Paragraph>We've sent a verification email</Paragraph>

        <Paragraph>
          Please check your inbox and click on the verification link to activate
          your account. If you don't see the email, check your spam folder.
        </Paragraph>
      </Card>
    </Container>
  );
};

export default EmailVerification;
