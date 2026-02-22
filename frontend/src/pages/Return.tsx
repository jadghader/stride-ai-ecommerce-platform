import React from "react";
import styled from "styled-components";

const Container = styled.section`
  padding: 80px 20px;
  background-color: ${({ theme }) => theme.backgroundSecondary || "#f7f9fc"};
  color: ${({ theme }) => theme.text || "#333"};
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
`;

const PageWrapper = styled.div`
  width: 100%;
  max-width: 1000px;
  display: flex;
  flex-direction: column;
  gap: 30px;
`;

const PageHeader = styled.div`
  text-align: center;
  margin-bottom: 20px;
`;

const PageTitle = styled.h1`
  font-size: 2.8rem;
  font-weight: 700;
  color: ${({ theme }) => theme.primary || "#3b82f6"};
  margin-bottom: 16px;
`;

const PageSubtitle = styled.p`
  font-size: 1.2rem;
  color: ${({ theme }) => theme.textSecondary || "#6b7280"};
  max-width: 600px;
  margin: 0 auto;
`;

const ContentCard = styled.div`
  background-color: ${({ theme }) => theme.background || "#fff"};
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  transition: transform 0.3s ease, box-shadow 0.3s ease;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 14px 40px rgba(0, 0, 0, 0.12);
  }
`;

const CardHeader = styled.div`
  padding: 24px 30px;
  background-color: ${({ theme }) => theme.primary || "#3b82f6"};
  color: white;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const CardIcon = styled.div`
  font-size: 1.8rem;
`;

const CardTitle = styled.h2`
  font-size: 1.6rem;
  font-weight: 600;
  margin: 0;
`;

const CardContent = styled.div`
  padding: 30px;
`;

const ContentSection = styled.div`
  margin-bottom: 24px;

  &:last-child {
    margin-bottom: 0;
  }
`;

const SectionTitle = styled.h3`
  font-size: 1.3rem;
  font-weight: 600;
  color: ${({ theme }) => theme.text || "#333"};
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 8px;

  &::before {
    content: "";
    display: block;
    width: 4px;
    height: 18px;
    background-color: ${({ theme }) => theme.primary || "#3b82f6"};
    border-radius: 2px;
  }
`;

const Text = styled.p`
  font-size: 1.1rem;
  line-height: 1.8;
  color: ${({ theme }) => theme.textSecondary || "#6b7280"};
  margin: 0;
`;

const StepsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 20px;
`;

const Step = styled.div`
  display: flex;
  gap: 16px;
`;

const StepNumber = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: ${({ theme }) => theme.primary || "#3b82f6"};
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  flex-shrink: 0;
`;

const StepContent = styled.div`
  flex-grow: 1;
`;

const StepTitle = styled.h4`
  font-size: 1.1rem;
  font-weight: 600;
  color: ${({ theme }) => theme.text || "#333"};
  margin: 0 0 6px 0;
`;

const StepText = styled.p`
  font-size: 1rem;
  line-height: 1.6;
  color: ${({ theme }) => theme.textSecondary || "#6b7280"};
  margin: 0;
`;

const InfoBox = styled.div`
  background-color: ${({ theme }) => theme.background || "#f0f4ff"};
  border-left: 4px solid ${({ theme }) => theme.primary || "#3b82f6"};
  padding: 16px 20px;
  border-radius: 6px;
  margin-top: 20px;
`;

const InfoText = styled.p`
  font-size: 1rem;
  line-height: 1.6;
  color: ${({ theme }) => theme.textSecondary || "#6b7280"};
  margin: 0;
`;

const ContactSection = styled.div`
  margin-top: 40px;
  text-align: center;
`;

const ContactTitle = styled.h3`
  font-size: 1.3rem;
  font-weight: 600;
  color: ${({ theme }) => theme.text || "#333"};
  margin-bottom: 12px;
`;

const ContactButton = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background-color: ${({ theme }) => theme.primary || "#3b82f6"};
  color: white;
  padding: 12px 24px;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 600;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme.buttonHoverPrimary || "#2563eb"};
  }
`;

const Returns = () => {
  return (
    <Container>
      <PageWrapper>
        <PageHeader>
          <PageTitle>Returns & Shipping</PageTitle>
          <PageSubtitle>
            Everything you need to know about our shipping and returns policies
            to ensure a smooth shopping experience.
          </PageSubtitle>
        </PageHeader>

        <ContentCard>
          <CardHeader>
            <CardIcon>📦</CardIcon>
            <CardTitle>Shipping Policy</CardTitle>
          </CardHeader>
          <CardContent>
            <ContentSection>
              <SectionTitle>Delivery Options</SectionTitle>
              <Text>
                We offer multiple shipping options to meet your needs. Free
                standard shipping is available for all orders over $50 within
                the United States. International shipping rates vary by
                location.
              </Text>
            </ContentSection>

            <ContentSection>
              <SectionTitle>Processing Times</SectionTitle>
              <Text>
                We process all orders within 2–3 business days. Once your order
                ships, you'll receive a confirmation email with tracking
                information.
              </Text>

              <StepsList>
                <Step>
                  <StepNumber>1</StepNumber>
                  <StepContent>
                    <StepTitle>Order Confirmation</StepTitle>
                    <StepText>
                      Your order is confirmed and begins processing within 24
                      hours.
                    </StepText>
                  </StepContent>
                </Step>
                <Step>
                  <StepNumber>2</StepNumber>
                  <StepContent>
                    <StepTitle>Packaging & Quality Check</StepTitle>
                    <StepText>
                      Our team carefully packages your items and performs a
                      quality check.
                    </StepText>
                  </StepContent>
                </Step>
                <Step>
                  <StepNumber>3</StepNumber>
                  <StepContent>
                    <StepTitle>Shipping</StepTitle>
                    <StepText>
                      Your order is handed to our shipping partner and begins
                      its journey to you.
                    </StepText>
                  </StepContent>
                </Step>
              </StepsList>
            </ContentSection>

            <ContentSection>
              <SectionTitle>Delivery Timeframes</SectionTitle>
              <Text>
                Standard shipping typically takes 3-5 business days after
                processing. Express shipping (1-2 business days) is available
                for an additional fee. International delivery times vary by
                destination.
              </Text>

              <InfoBox>
                <InfoText>
                  <strong>Note:</strong> Delivery times may be extended during
                  holidays, sales events, or due to circumstances beyond our
                  control. We appreciate your patience.
                </InfoText>
              </InfoBox>
            </ContentSection>
          </CardContent>
        </ContentCard>

        <ContentCard>
          <CardHeader>
            <CardIcon>↩️</CardIcon>
            <CardTitle>Returns Policy</CardTitle>
          </CardHeader>
          <CardContent>
            <ContentSection>
              <SectionTitle>Return Eligibility</SectionTitle>
              <Text>
                Not in love with your order? No worries. You can return items
                within 30 days of purchase — as long as they're in original
                condition with tags attached. Discounted items are eligible for
                exchange only.
              </Text>
            </ContentSection>

            <ContentSection>
              <SectionTitle>How to Return</SectionTitle>
              <Text>
                Returning your items is simple. Follow these steps for a
                hassle-free return process:
              </Text>

              <StepsList>
                <Step>
                  <StepNumber>1</StepNumber>
                  <StepContent>
                    <StepTitle>Contact Us</StepTitle>
                    <StepText>
                      Reach out to our customer service team to initiate your
                      return. We'll send you a return authorization and
                      instructions.
                    </StepText>
                  </StepContent>
                </Step>
                <Step>
                  <StepNumber>2</StepNumber>
                  <StepContent>
                    <StepTitle>Package Your Items</StepTitle>
                    <StepText>
                      Securely package the items in their original condition
                      with all tags and packaging.
                    </StepText>
                  </StepContent>
                </Step>
                <Step>
                  <StepNumber>3</StepNumber>
                  <StepContent>
                    <StepTitle>Ship Your Return</StepTitle>
                    <StepText>
                      Use the provided return shipping label or ship to our
                      returns address.
                    </StepText>
                  </StepContent>
                </Step>
                <Step>
                  <StepNumber>4</StepNumber>
                  <StepContent>
                    <StepTitle>Refund Processing</StepTitle>
                    <StepText>
                      Once we receive and inspect your return, we'll process
                      your refund to your original payment method within 5-7
                      business days.
                    </StepText>
                  </StepContent>
                </Step>
              </StepsList>
            </ContentSection>

            <ContentSection>
              <SectionTitle>Exceptions</SectionTitle>
              <Text>
                Some items are not eligible for return, including personalized
                products, underwear, and sale items marked as final sale. Gift
                cards are non-refundable.
              </Text>
            </ContentSection>
          </CardContent>
        </ContentCard>

        <ContactSection>
          <ContactTitle>Need More Help?</ContactTitle>
          <Text>
            Our customer service team is ready to assist you with any questions
            about shipping or returns.
          </Text>
          <ContactButton href="/contact">Contact Support</ContactButton>
        </ContactSection>
      </PageWrapper>
    </Container>
  );
};

export default Returns;
