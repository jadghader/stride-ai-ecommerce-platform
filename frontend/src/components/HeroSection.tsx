import React, { useState } from "react";
import styled from "styled-components";
import useNavigateWithScroll from "../utils/useNavigateWithScroll";

// Animation keyframes
const fadeIn = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;

const Container = styled.section`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 600px;
  max-height: 800px;
  overflow: hidden;
  padding: 60px 20px;
  text-align: center;
  background: ${({ theme }) => theme.backgroundTertiary};
  color: ${({ theme }) => theme.text};
  position: relative;

  ${fadeIn}
  animation: fadeIn 0.8s ease-out;

  @media (min-width: 768px) {
    flex-direction: row;
    text-align: left;
    padding: 100px 60px;
    gap: 40px;
  }
`;

const Content = styled.div`
  flex: 1;
  max-width: 600px;
  margin-bottom: 40px;
  z-index: 1;

  ${fadeIn}
  animation: fadeIn 0.8s ease-out 0.2s forwards;
  opacity: 0;

  @media (min-width: 768px) {
    margin-bottom: 0;
  }
`;

const Heading = styled.h1`
  font-size: 2.4rem;
  margin-bottom: 20px;
  font-weight: 900;
  text-transform: uppercase;
  color: ${({ theme }) => theme.primary};
  line-height: 1.1;
  letter-spacing: -0.5px;

  @media (min-width: 768px) {
    font-size: 3.5rem;
  }

  span {
    display: inline-block;
    position: relative;

    &::after {
      content: "";
      position: absolute;
      bottom: 0;
      left: 0;
      width: 100%;
      height: 8px;
      background-color: ${({ theme }) => `${theme.primary}30`};
      z-index: -1;
    }
  }
`;

const Subtext = styled.p`
  font-size: 1.1rem;
  margin-bottom: 30px;
  line-height: 1.6;
  font-weight: 500;
  color: ${({ theme }) => theme.textSecondary};
  max-width: 90%;

  @media (min-width: 768px) {
    font-size: 1.25rem;
  }
`;

const ButtonContainer = styled.div`
  display: flex;
  gap: 16px;
  flex-direction: column;
  align-items: center;


  @media (min-width: 768px) {
    align-items: flex-start;
  }
`;

const PrimaryButton = styled.button`
  padding: 14px 28px;
  background-color: ${({ theme }) => theme.primary};
  color: white;
  border: none;
  border-radius: 100px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px ${({ theme }) => `${theme.primary}50`};

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 8px 20px ${({ theme }) => `${theme.primary}60`};
    background-color: ${({ theme }) => theme.buttonHoverPrimary};
  }

  &:active {
    transform: translateY(0);
  }

  &:focus {
    outline: 2px solid ${({ theme }) => `${theme.primary}80`};
    outline-offset: 2px;
  }
`;

const ImageContainer = styled.div`
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 320px;
  perspective: 1200px;
  position: relative;

  ${fadeIn}
  animation: fadeIn 0.8s ease-out 0.4s forwards;
  opacity: 0;

  &::before {
    content: "";
    position: absolute;
    width: 200px;
    height: 200px;
    border-radius: 50%;
    background: ${({ theme }) => `${theme.primary}20`};
    filter: blur(60px);
    z-index: 0;
  }

  @media (min-width: 768px) {
    height: 450px;
  }

  @media (min-width: 1024px) {
    height: 520px;
  }
`;

const StyledImage = styled.img<{ $isHovered: boolean }>`
  height: 100%;
  width: auto;
  max-height: 300px;
  border-radius: 24px;
  object-fit: contain;
  transform: ${({ $isHovered }) =>
    $isHovered
      ? "rotateY(0deg) rotateX(0deg) scale(1.05)"
      : "rotateY(-10deg) rotateX(5deg)"};
  box-shadow: ${({ $isHovered }) =>
    $isHovered
      ? "0 40px 80px rgba(0, 0, 0, 0.35)"
      : "0 30px 60px rgba(0, 0, 0, 0.25)"};
  transition: transform 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275),
    box-shadow 0.6s ease;
  z-index: 1;

  @media (min-width: 768px) {
    max-height: 420px;
    max-width: 100%;
  }

  @media (min-width: 1024px) {
    max-height: 500px;
    max-width: 90%;
  }
`;

const HeroSection = () => {
  const navigate = useNavigateWithScroll();
  const [isImageHovered, setIsImageHovered] = useState(false);

  return (
    <Container>
      <Content>
        <Heading>
          Unleash Your <span>Style</span>.
          <br />
          Move <span>Boldly</span>.
        </Heading>
        <Subtext>
          Redefine performance with our curated collection of sneakers,
          streetwear, and athletic gear — built for comfort, crafted for
          movement.
        </Subtext>
        <ButtonContainer>
          <PrimaryButton
            onClick={() => navigate("/products")}
            aria-label="Explore the Collection"
          >
            Explore the Collection
          </PrimaryButton>
        </ButtonContainer>
      </Content>
      <ImageContainer>
        <StyledImage
          src="/assets/heroImage.jpeg"
          alt="Athletic Sneaker Display"
          $isHovered={isImageHovered}
          onMouseEnter={() => setIsImageHovered(true)}
          onMouseLeave={() => setIsImageHovered(false)}
          loading="eager"
        />
      </ImageContainer>
    </Container>
  );
};

export default HeroSection;
