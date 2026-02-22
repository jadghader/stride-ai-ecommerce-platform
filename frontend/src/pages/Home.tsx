import React from "react";
import HeroSection from "../components/HeroSection";
import CategoryGrid from "../components/CategoryGrid";
import FeaturedProducts from "../components/FeaturedProducts";
import ChatWidget from "../components/ChatWidget";
import styled from "styled-components";

const PageContainer = styled.div`
  display: flex;
  justify-content: center;
  position: relative;
`;

const ContentContainer = styled.div`
  width: 100%;
`;

const Home: React.FC = () => {
  return (
    <PageContainer>
      <ContentContainer>
        <HeroSection />
        <CategoryGrid />
        <FeaturedProducts />
      </ContentContainer>
      <ChatWidget />
    </PageContainer>
  );
};

export default Home;
