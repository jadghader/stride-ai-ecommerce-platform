import React from "react";
import styled from "styled-components";
import useNavigateWithScroll from "../utils/useNavigateWithScroll";

const Container = styled.section`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 550px;
  max-height: 700px;
  overflow: hidden;
  padding: 60px 20px;
  text-align: center;
  background: ${({ theme }) => theme.backgroundTertiary};
  color: ${({ theme }) => theme.text};
  @media (min-width: 768px) {
    flex-direction: row;
    text-align: left;
    padding: 100px 60px;
  }
`;

const Content = styled.div`
  flex: 1;
  max-width: 600px;
  margin-bottom: 40px;
  @media (min-width: 768px) {
    margin-bottom: 0;
  }
`;

const Heading = styled.h1`
  font-size: 2.2rem;
  margin-bottom: 20px;
  font-weight: 900;
  text-transform: uppercase;
  color: ${({ theme }) => theme.primary};
  @media (min-width: 768px) {
    font-size: 3.2rem;
  }
`;

const ErrorCode = styled.div`
  font-size: 6rem;
  font-weight: 900;
  line-height: 1;
  margin-bottom: 20px;
  position: relative;
  display: inline-block;
  color: ${({ theme }) => theme.primary};

  &::after {
    content: "404";
    position: absolute;
    left: 3px;
    top: 3px;
    color: ${({ theme }) => theme.secondary || "#ff6b6b"};
    z-index: -1;
  }

  @media (min-width: 768px) {
    font-size: 8rem;
  }
`;

const Subtext = styled.p`
  font-size: 1rem;
  margin-bottom: 30px;
  line-height: 1.6;
  font-weight: 500;
  @media (min-width: 768px) {
    font-size: 1.2rem;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 15px;

  @media (min-width: 480px) {
    flex-direction: row;
  }
`;

// Add proper TypeScript interface for the button props
interface ButtonProps {
  secondary?: boolean;
}

const Button = styled.button<ButtonProps>`
  padding: 12px 24px;
  background-color: ${({ theme, secondary }) =>
    secondary ? "transparent" : theme.primary};
  color: ${({ theme, secondary }) => (secondary ? theme.primary : "white")};
  border: ${({ theme, secondary }) =>
    secondary ? `2px solid ${theme.primary}` : "none"};
  border-radius: 100px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  &:hover {
    transform: scale(1.05);
    background-color: ${({ theme, secondary }) =>
      secondary ? "rgba(255,255,255,0.1)" : theme.buttonHoverPrimary};
  }
`;

const ImageContainer = styled.div`
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 300px;
  perspective: 1000px;
  position: relative;

  @media (min-width: 768px) {
    height: 400px;
  }

  @media (min-width: 1024px) {
    height: 500px;
  }
`;

// Add proper TypeScript interface for the floating element props
interface FloatingElementProps {
  color?: string;
  delay?: string;
}

const FloatingElement = styled.div<FloatingElementProps>`
  position: absolute;
  width: 20px;
  height: 20px;
  background: ${({ theme, color }) => color || theme.primary};
  border-radius: 50%;
  opacity: 0.7;
  filter: blur(4px);
  animation: float 6s ease-in-out infinite;
  animation-delay: ${({ delay }) => delay || "0s"};

  @keyframes float {
    0% {
      transform: translateY(0) translateX(0);
    }
    50% {
      transform: translateY(-25px) translateX(10px);
    }
    100% {
      transform: translateY(0) translateX(0);
    }
  }
`;

const Astronaut = styled.div`
  width: 250px;
  height: 250px;
  position: relative;
  transform-style: preserve-3d;
  transform: rotateY(-10deg) rotateX(5deg);
  transition: transform 0.4s ease;

  &:hover {
    transform: rotateY(0deg) rotateX(0deg) scale(1.03);
  }

  @media (min-width: 768px) {
    width: 300px;
    height: 300px;
  }

  &::before {
    content: "404";
    position: absolute;
    font-size: 8rem;
    color: ${({ theme }) => theme.backgroundSecondary || "#f0f0f0"};
    font-weight: 900;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    opacity: 0.3;
    z-index: -1;
  }

  svg {
    width: 100%;
    height: 100%;
    filter: drop-shadow(0 10px 20px rgba(0, 0, 0, 0.2));
    animation: float 4s ease-in-out infinite;
  }
`;

const NotFoundPage: React.FC = () => {
  const navigate =  useNavigateWithScroll();

  return (
    <Container>
      <Content>
        <ErrorCode>404</ErrorCode>
        <Heading>Houston, We Have a Problem</Heading>
        <Subtext>
          The page you're looking for has drifted into deep space. Our
          astronauts are searching for it, but in the meantime, let's get you
          back to familiar territory.
        </Subtext>
        <ButtonGroup>
          <Button onClick={() => navigate("/")}>Return Home</Button>
          <Button secondary onClick={() => window.history.back()}>
            Go Back
          </Button>
        </ButtonGroup>
      </Content>
      <ImageContainer>
        {/* Use individual props instead of spreading style */}
        <FloatingElement
          style={{ top: "10%", left: "20%", width: "10px", height: "10px" }}
        />
        <FloatingElement
          color="#ff6b6b"
          style={{ top: "30%", right: "25%" }}
          delay="1s"
        />
        <FloatingElement
          color="#feca57"
          style={{ bottom: "20%", left: "30%", width: "15px", height: "15px" }}
          delay="2s"
        />
        <FloatingElement
          color="#1dd1a1"
          style={{ bottom: "30%", right: "15%", width: "12px", height: "12px" }}
          delay="3s"
        />

        <Astronaut>
          <svg
            viewBox="0 0 512 512"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M256 56C169.8 56 100 125.8 100 212C100 290.4 156.8 354.4 232 363.2V400H180V456H232V484H280V456H332V400H280V363.2C355.2 354.4 412 290.4 412 212C412 125.8 342.2 56 256 56Z"
              fill="#E0E0E0"
            />
            <path
              d="M324 212C324 249.4 294 280 256 280C218 280 188 249.4 188 212C188 174.6 218 144 256 144C294 144 324 174.6 324 212Z"
              fill="#FFFFFF"
            />
            <path
              d="M256 112C200.8 112 156 156.8 156 212C156 267.2 200.8 312 256 312C311.2 312 356 267.2 356 212C356 156.8 311.2 112 256 112ZM256 280C218 280 188 249.4 188 212C188 174.6 218 144 256 144C294 144 324 174.6 324 212C324 249.4 294 280 256 280Z"
              fill="#2196F3"
            />
            <path
              d="M412 212C412 125.8 342.2 56 256 56C169.8 56 100 125.8 100 212C100 290.4 156.8 354.4 232 363.2V400H180V456H232V484H280V456H332V400H280V363.2C355.2 354.4 412 290.4 412 212ZM256 332C189.8 332 136 278.2 136 212C136 145.8 189.8 92 256 92C322.2 92 376 145.8 376 212C376 278.2 322.2 332 256 332Z"
              fill="#424242"
            />
            <circle cx="236" cy="204" r="12" fill="#424242" />
            <circle cx="276" cy="204" r="12" fill="#424242" />
          </svg>
        </Astronaut>
      </ImageContainer>
    </Container>
  );
};

export default NotFoundPage;
