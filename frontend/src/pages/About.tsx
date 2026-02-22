import React from "react";
import styled, { keyframes } from "styled-components";

// Animations
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const Container = styled.section`
  padding: 0;
  background-color: ${({ theme }) => theme.backgroundSecondary || "#f8f9fa"};
  color: ${({ theme }) => theme.text || "#212529"};
  min-height: 100vh;
  position: relative;
  overflow: hidden;
`;

const HeroSection = styled.div`
  height: 60vh;
  width: 100%;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
`;

const HeroContent = styled.div`
  position: relative;
  z-index: 2;
  text-align: center;
  max-width: 800px;
  padding: 0 20px;
  animation: ${fadeIn} 1s ease-out;
`;

const HeroTitle = styled.h1`
  font-size: 4rem;
  font-weight: 800;
  color: ${({ theme }) => theme.text || "#000"};
  margin-bottom: 20px;
  letter-spacing: -0.5px;

  @media (max-width: 768px) {
    font-size: 3rem;
  }
`;

const HeroTagline = styled.p`
  font-size: 1.5rem;
  font-weight: 500;
  color: ${({ theme }) => theme.text || "#000"};
  max-width: 600px;
  margin: 0 auto;
  line-height: 1.4;

  @media (max-width: 768px) {
    font-size: 1.2rem;
  }
`;

const ContentWrapper = styled.div`
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 80px 20px;

  @media (max-width: 768px) {
    padding: 60px 20px;
  }
`;

interface SectionProps {
  delayAnimation?: string;
}

const Section = styled.div<SectionProps>`
  margin-bottom: 100px;
  animation: ${fadeIn} 1s ease-out;
  animation-fill-mode: both;
  animation-delay: ${(props) => props.delayAnimation || "0s"};

  &:last-child {
    margin-bottom: 0;
  }
`;

const SectionHeader = styled.div`
  margin-bottom: 60px;
  text-align: center;
`;

const SectionTitle = styled.h2`
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 16px;
  color: ${({ theme }) => theme.primary || "#000"};
  position: relative;
  display: inline-block;

  &:after {
    content: "";
    position: absolute;
    bottom: -10px;
    left: 50%;
    transform: translateX(-50%);
    width: 60px;
    height: 4px;
    background-color: ${({ theme }) => theme.primary || "#ff4d00"};
    border-radius: 2px;
  }
`;

const StorySection = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 60px;
  align-items: center;

  @media (max-width: 992px) {
    grid-template-columns: 1fr;
    gap: 40px;
  }
`;

const StoryImage = styled.img`
  width: 100%;
  height: 500px;
  object-fit: cover;
  border-radius: 12px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);

  @media (max-width: 768px) {
    height: 350px;
  }
`;

const StoryContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const StoryTitle = styled.h3`
  font-size: 2rem;
  font-weight: 600;
  color: ${({ theme }) => theme.text || "#212529"};
`;

const StoryText = styled.p`
  font-size: 1.1rem;
  line-height: 1.8;
  color: ${({ theme }) => theme.textSecondary || "#495057"};
`;

const ValuesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 30px;

  @media (max-width: 992px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 576px) {
    grid-template-columns: 1fr;
  }
`;

const ValueCard = styled.div`
  background: ${({ theme }) => theme.background || "#fff"};
  border-radius: 12px;
  padding: 32px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
  transition: transform 0.3s ease, box-shadow 0.3s ease;

  &:hover {
    transform: translateY(-10px);
    box-shadow: 0 15px 40px rgba(0, 0, 0, 0.1);
  }
`;

const ValueIcon = styled.div`
  font-size: 2rem;
  margin-bottom: 20px;
  color: ${({ theme }) => theme.primary || "#ff4d00"};
`;

const ValueTitle = styled.h4`
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 16px;
  color: ${({ theme }) => theme.text || "#212529"};
`;

const ValueText = styled.p`
  font-size: 1rem;
  line-height: 1.6;
  color: ${({ theme }) => theme.textSecondary || "#495057"};
`;

const TeamSection = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 30px;

  @media (max-width: 1100px) {
    grid-template-columns: repeat(3, 1fr);
  }

  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 576px) {
    grid-template-columns: 1fr;
  }
`;

const TeamMember = styled.div`
  text-align: center;
`;

const MemberImage = styled.div`
  width: 100%;
  aspect-ratio: 1;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 16px;
  position: relative;

  &:before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(
      to top,
      rgba(0, 0, 0, 0.5) 0%,
      rgba(0, 0, 0, 0) 50%
    );
    opacity: 0;
    transition: opacity 0.3s ease;
  }

  &:hover:before {
    opacity: 1;
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.5s ease;
  }

  &:hover img {
    transform: scale(1.05);
  }
`;

const MemberName = styled.h4`
  font-size: 1.2rem;
  font-weight: 600;
  margin-bottom: 6px;
  color: ${({ theme }) => theme.text || "#212529"};
`;

const MemberTitle = styled.p`
  font-size: 0.9rem;
  color: ${({ theme }) => theme.textSecondary || "#6c757d"};
`;

const CtaSection = styled.div`
  text-align: center;
  padding: 80px 20px;
  background-color: ${({ theme }) => theme.primary || "#ff4d00"};
  color: white;
  border-radius: 12px;
  margin-top: 100px;
`;

const CtaTitle = styled.h2`
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 24px;
`;

const CtaText = styled.p`
  font-size: 1.2rem;
  max-width: 600px;
  margin: 0 auto 32px;
`;

const CtaButton = styled.a`
  display: inline-block;
  background-color: white;
  color: ${({ theme }) => theme.primary || "#ff4d00"};
  font-size: 1.1rem;
  font-weight: 600;
  padding: 16px 32px;
  border-radius: 50px;
  text-decoration: none;
  transition: transform 0.3s ease, box-shadow 0.3s ease;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
  }
`;

// Icons component with proper TypeScript definitions
interface IconProps {
  name:
    | "quality"
    | "innovation"
    | "sustainability"
    | "community"
    | "passion"
    | "integrity";
}

const Icon: React.FC<IconProps> = ({ name }) => {
  const icons: Record<IconProps["name"], string> = {
    quality: "⭐",
    innovation: "💡",
    sustainability: "🌱",
    community: "👥",
    passion: "❤️",
    integrity: "🛡️",
  };

  return <span style={{ fontSize: "2rem" }}>{icons[name]}</span>;
};

const About: React.FC = () => {
  return (
    <Container>
      <HeroSection>
        <HeroContent>
          <HeroTitle>Our Story</HeroTitle>
          <HeroTagline>
            Pushing boundaries, inspiring movement, and revolutionizing
            sportswear since 1964.
          </HeroTagline>
        </HeroContent>
      </HeroSection>

      <ContentWrapper>
        <Section delayAnimation="0.2s">
          <SectionHeader>
            <SectionTitle>Who We Are</SectionTitle>
          </SectionHeader>
          <StorySection>
            <StoryImage src="/assets/aboutUs.jpg" alt="Our journey" />
            <StoryContent>
              <StoryTitle>
                Pioneering athletic excellence for over five decades
              </StoryTitle>
              <StoryText>
                Born from a passion for performance and innovation, our journey
                began with a simple mission: to provide athletes with the tools
                they need to reach their full potential. Today, we've grown into
                a global brand that continues to push the boundaries of what's
                possible in sportswear.
              </StoryText>
              <StoryText>
                What sets us apart is our relentless pursuit of excellence. We
                don't just create products; we engineer solutions that enhance
                athletic performance while delivering unparalleled style and
                comfort. Our team of designers and engineers work tirelessly to
                incorporate cutting-edge technology into every product we
                create.
              </StoryText>
              <StoryText>
                But our commitment extends beyond products. We're dedicated to
                fostering a community that celebrates diversity, promotes
                sustainability, and inspires the next generation of athletes to
                dream bigger and reach higher.
              </StoryText>
            </StoryContent>
          </StorySection>
        </Section>

        <Section delayAnimation="0.4s">
          <SectionHeader>
            <SectionTitle>Our Values</SectionTitle>
          </SectionHeader>
          <ValuesGrid>
            <ValueCard>
              <ValueIcon>
                <Icon name="innovation" />
              </ValueIcon>
              <ValueTitle>Innovation</ValueTitle>
              <ValueText>
                We constantly push boundaries and challenge conventions to
                create products that revolutionize athletic performance.
              </ValueText>
            </ValueCard>
            <ValueCard>
              <ValueIcon>
                <Icon name="quality" />
              </ValueIcon>
              <ValueTitle>Excellence</ValueTitle>
              <ValueText>
                We are committed to the highest standards of quality in
                everything we do, from design to customer experience.
              </ValueText>
            </ValueCard>
            <ValueCard>
              <ValueIcon>
                <Icon name="sustainability" />
              </ValueIcon>
              <ValueTitle>Sustainability</ValueTitle>
              <ValueText>
                We're dedicated to reducing our environmental footprint and
                creating products that are better for athletes and the planet.
              </ValueText>
            </ValueCard>
            <ValueCard>
              <ValueIcon>
                <Icon name="community" />
              </ValueIcon>
              <ValueTitle>Inclusivity</ValueTitle>
              <ValueText>
                We believe sports are for everyone. We design products that
                empower athletes of all abilities, backgrounds, and body types.
              </ValueText>
            </ValueCard>
            <ValueCard>
              <ValueIcon>
                <Icon name="passion" />
              </ValueIcon>
              <ValueTitle>Passion</ValueTitle>
              <ValueText>
                Our love for sports and movement drives everything we do. We're
                athletes creating for athletes.
              </ValueText>
            </ValueCard>
            <ValueCard>
              <ValueIcon>
                <Icon name="integrity" />
              </ValueIcon>
              <ValueTitle>Integrity</ValueTitle>
              <ValueText>
                We operate with transparency and honesty, building trust with
                our customers and within our communities.
              </ValueText>
            </ValueCard>
          </ValuesGrid>
        </Section>

        <CtaSection>
          <CtaTitle>Join Our Movement</CtaTitle>
          <CtaText>
            Discover our latest collection and experience the perfect blend of
            performance, comfort, and style.
          </CtaText>
          <CtaButton href="/products">Shop Now</CtaButton>
        </CtaSection>
      </ContentWrapper>
    </Container>
  );
};

export default About;
