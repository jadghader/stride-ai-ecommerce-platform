import React, { useState } from "react";
import styled from "styled-components";

// Styled Components
const Container = styled.section`
  padding: 80px 20px;
  background-color: ${({ theme }) => theme.backgroundSecondary || "#f7f9fc"};
  color: ${({ theme }) => theme.text || "#333"};
  display: flex;
  justify-content: center;
  min-height: 100vh;
`;

const PageWrapper = styled.div`
  width: 100%;
  max-width: 1100px;
  display: flex;
  flex-direction: column;
  gap: 40px;
`;

const PageHeader = styled.div`
  text-align: center;
  margin-bottom: 10px;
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
  max-width: 700px;
  margin: 0 auto;
  line-height: 1.6;
`;

const Card = styled.div`
  background-color: ${({ theme }) => theme.background || "#fff"};
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  overflow: hidden;
`;

const CardHeader = styled.div`
  padding: 20px 30px;
  background-color: ${({ theme }) => theme.primary || "#3b82f6"};
  color: white;
`;

const CardTitle = styled.h2`
  font-size: 1.6rem;
  font-weight: 600;
  margin: 0;
`;

const CardContent = styled.div`
  padding: 30px;
`;

const SectionTitle = styled.h3`
  font-size: 1.4rem;
  font-weight: 600;
  color: ${({ theme }) => theme.text || "#333"};
  margin: 0 0 20px 0;
  display: flex;
  align-items: center;
  gap: 10px;

  &::before {
    content: "";
    display: block;
    width: 4px;
    height: 24px;
    background-color: ${({ theme }) => theme.primary || "#3b82f6"};
    border-radius: 2px;
  }
`;

const Text = styled.p`
  font-size: 1.1rem;
  line-height: 1.8;
  color: ${({ theme }) => theme.textSecondary || "#6b7280"};
  margin: 0 0 20px 0;
`;

const TabsContainer = styled.div`
  display: flex;
  border-bottom: 2px solid ${({ theme }) => theme.border || "#e5e7eb"};
  margin-bottom: 30px;
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const Tab = styled.button<{ active?: boolean }>`
  padding: 12px 24px;
  font-size: 1.1rem;
  font-weight: 600;
  background: none;
  border: none;
  border-bottom: 3px solid
    ${({ active, theme }) =>
      active ? theme.primary || "#3b82f6" : "transparent"};
  color: ${({ active, theme }) =>
    active ? theme.primary || "#3b82f6" : theme.textSecondary || "#6b7280"};
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    color: ${({ theme }) => theme.primary || "#3b82f6"};
  }
`;

const TableContainer = styled.div`
  overflow-x: auto;
  margin-bottom: 30px;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 1rem;
`;

const TableHead = styled.thead`
  background-color: ${({ theme }) => theme.background || "#f3f4f6"};
`;

const TableRow = styled.tr`
  &:nth-child(even) {
    background-color: ${({ theme }) => theme.background || "#f9fafb"};
  }
`;

const TableHeader = styled.th`
  padding: 16px;
  text-align: left;
  font-weight: 600;
  color: ${({ theme }) => theme.text || "#333"};
  border-bottom: 2px solid ${({ theme }) => theme.border || "#e5e7eb"};
  white-space: nowrap;
`;

const TableCell = styled.td`
  padding: 16px;
  border-bottom: 1px solid ${({ theme }) => theme.border || "#e5e7eb"};
`;

const HighlightCell = styled(TableCell)`
  font-weight: 600;
  color: ${({ theme }) => theme.text || "#333"};
`;

const InfoBox = styled.div`
  background-color: ${({ theme }) => theme.background || "#f0f4ff"};
  border-left: 4px solid ${({ theme }) => theme.primary || "#3b82f6"};
  padding: 16px 20px;
  border-radius: 6px;
  margin-top: 20px;
  margin-bottom: 30px;
`;

const InfoTitle = styled.h4`
  font-size: 1.1rem;
  font-weight: 600;
  color: ${({ theme }) => theme.text || "#333"};
  margin: 0 0 8px 0;
`;

const InfoText = styled.p`
  font-size: 1rem;
  line-height: 1.6;
  color: ${({ theme }) => theme.textSecondary || "#6b7280"};
  margin: 0;
`;

const MeasurementSection = styled.div`
  margin-top: 40px;
`;

const StepGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
  margin-top: 30px;
`;

const StepCard = styled.div`
  padding: 24px;
  border-radius: 12px;
  background-color: ${({ theme }) => theme.background || "#f9fafb"};
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const StepNumber = styled.div`
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: ${({ theme }) => theme.primary || "#3b82f6"};
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 1.1rem;
`;

const StepTitle = styled.h4`
  font-size: 1.2rem;
  font-weight: 600;
  color: ${({ theme }) => theme.text || "#333"};
  margin: 8px 0 0 0;
`;

const StepText = styled.p`
  font-size: 1rem;
  line-height: 1.6;
  color: ${({ theme }) => theme.textSecondary || "#6b7280"};
  margin: 0;
`;

const HelpSection = styled.div`
  margin-top: 40px;
  display: flex;
  gap: 24px;
  flex-direction: column;
  align-items: center;
  text-align: center;

  @media (min-width: 768px) {
    flex-direction: row;
    text-align: left;
    align-items: flex-start;
  }
`;

const HelpCard = styled.div`
  padding: 24px;
  border-radius: 12px;
  background-color: ${({ theme }) => theme.background || "#fff"};
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const HelpTitle = styled.h4`
  font-size: 1.2rem;
  font-weight: 600;
  color: ${({ theme }) => theme.text || "#333"};
  margin: 0;
  display: flex;
  align-items: center;
  gap: 10px;
`;

const HelpButton = styled.a`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background-color: ${({ theme }) => theme.primary || "#3b82f6"};
  color: white;
  padding: 12px 24px;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 600;
  margin-top: 8px;
  transition: background-color 0.2s ease;
  width: fit-content;

  &:hover {
    background-color: ${({ theme }) => theme.buttonHoverPrimary || "#2563eb"};
  }
`;

const SizeGuide = () => {
  const [activeTab, setActiveTab] = useState("footwear");

  const mensShoeSizes = [
    { us: "7", uk: "6", eu: "39", cm: "25" },
    { us: "8", uk: "7", eu: "41", cm: "26" },
    { us: "9", uk: "8", eu: "42", cm: "27" },
    { us: "10", uk: "9", eu: "43", cm: "28" },
    { us: "11", uk: "10", eu: "44", cm: "29" },
    { us: "12", uk: "11", eu: "46", cm: "30" },
    { us: "13", uk: "12", eu: "47", cm: "31" },
  ];

  const womensShoeSizes = [
    { us: "5", uk: "3", eu: "35", cm: "22" },
    { us: "6", uk: "4", eu: "36", cm: "23" },
    { us: "7", uk: "5", eu: "38", cm: "24" },
    { us: "8", uk: "6", eu: "39", cm: "25" },
    { us: "9", uk: "7", eu: "40", cm: "26" },
    { us: "10", uk: "8", eu: "41", cm: "27" },
    { us: "11", uk: "9", eu: "42", cm: "28" },
  ];

  const mensApparelSizes = [
    { size: "XS", chest: "33-35", waist: "27-29", hips: "33-35" },
    { size: "S", chest: "36-38", waist: "30-32", hips: "36-38" },
    { size: "M", chest: "39-41", waist: "33-35", hips: "39-41" },
    { size: "L", chest: "42-44", waist: "36-38", hips: "42-44" },
    { size: "XL", chest: "45-47", waist: "39-41", hips: "45-47" },
    { size: "XXL", chest: "48-50", waist: "42-44", hips: "48-50" },
  ];

  const womensApparelSizes = [
    { size: "XS", chest: "31-33", waist: "23-25", hips: "33-35" },
    { size: "S", chest: "34-36", waist: "26-28", hips: "36-38" },
    { size: "M", chest: "37-39", waist: "29-31", hips: "39-41" },
    { size: "L", chest: "40-42", waist: "32-34", hips: "42-44" },
    { size: "XL", chest: "43-45", waist: "35-37", hips: "45-47" },
    { size: "XXL", chest: "46-48", waist: "38-40", hips: "48-50" },
  ];

  return (
    <Container>
      <PageWrapper>
        <PageHeader>
          <PageTitle>Size Guide</PageTitle>
          <PageSubtitle>
            Find your perfect fit with our comprehensive size charts. We
            recommend measuring yourself before ordering to ensure the best fit.
          </PageSubtitle>
        </PageHeader>

        <Card>
          <CardHeader>
            <CardTitle>Find Your Perfect Fit</CardTitle>
          </CardHeader>
          <CardContent>
            <TabsContainer>
              <Tab
                active={activeTab === "footwear"}
                onClick={() => setActiveTab("footwear")}
              >
                Footwear
              </Tab>
              <Tab
                active={activeTab === "apparel"}
                onClick={() => setActiveTab("apparel")}
              >
                Apparel
              </Tab>
              <Tab
                active={activeTab === "how-to-measure"}
                onClick={() => setActiveTab("how-to-measure")}
              >
                How to Measure
              </Tab>
            </TabsContainer>

            {activeTab === "footwear" && (
              <>
                <SectionTitle>Men's Footwear</SectionTitle>
                <Text>
                  Find your perfect shoe size using our men's footwear size
                  chart. We recommend measuring your foot and referring to the
                  centimeter measurements for the most accurate fit.
                </Text>

                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableHeader>US</TableHeader>
                        <TableHeader>UK</TableHeader>
                        <TableHeader>EU</TableHeader>
                        <TableHeader>Foot Length (cm)</TableHeader>
                      </TableRow>
                    </TableHead>
                    <tbody>
                      {mensShoeSizes.map((size, index) => (
                        <TableRow key={index}>
                          <HighlightCell>{size.us}</HighlightCell>
                          <TableCell>{size.uk}</TableCell>
                          <TableCell>{size.eu}</TableCell>
                          <TableCell>{size.cm}</TableCell>
                        </TableRow>
                      ))}
                    </tbody>
                  </Table>
                </TableContainer>

                <SectionTitle>Women's Footwear</SectionTitle>
                <Text>
                  Find your perfect shoe size using our women's footwear size
                  chart. We recommend measuring your foot and referring to the
                  centimeter measurements for the most accurate fit.
                </Text>

                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableHeader>US</TableHeader>
                        <TableHeader>UK</TableHeader>
                        <TableHeader>EU</TableHeader>
                        <TableHeader>Foot Length (cm)</TableHeader>
                      </TableRow>
                    </TableHead>
                    <tbody>
                      {womensShoeSizes.map((size, index) => (
                        <TableRow key={index}>
                          <HighlightCell>{size.us}</HighlightCell>
                          <TableCell>{size.uk}</TableCell>
                          <TableCell>{size.eu}</TableCell>
                          <TableCell>{size.cm}</TableCell>
                        </TableRow>
                      ))}
                    </tbody>
                  </Table>
                </TableContainer>

                <InfoBox>
                  <InfoTitle>Footwear Sizing Tips</InfoTitle>
                  <InfoText>
                    If you're between sizes, we recommend sizing up. For wider
                    feet, consider going up half a size. Remember that different
                    styles may fit differently, so always check the
                    product-specific fit information on each product page.
                  </InfoText>
                </InfoBox>
              </>
            )}

            {activeTab === "apparel" && (
              <>
                <SectionTitle>Men's Apparel</SectionTitle>
                <Text>
                  Use the chart below to find your perfect size in our men's
                  clothing. Measurements are in inches.
                </Text>

                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableHeader>Size</TableHeader>
                        <TableHeader>Chest</TableHeader>
                        <TableHeader>Waist</TableHeader>
                        <TableHeader>Hips</TableHeader>
                      </TableRow>
                    </TableHead>
                    <tbody>
                      {mensApparelSizes.map((size, index) => (
                        <TableRow key={index}>
                          <HighlightCell>{size.size}</HighlightCell>
                          <TableCell>{size.chest}"</TableCell>
                          <TableCell>{size.waist}"</TableCell>
                          <TableCell>{size.hips}"</TableCell>
                        </TableRow>
                      ))}
                    </tbody>
                  </Table>
                </TableContainer>

                <SectionTitle>Women's Apparel</SectionTitle>
                <Text>
                  Use the chart below to find your perfect size in our women's
                  clothing. Measurements are in inches.
                </Text>

                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableHeader>Size</TableHeader>
                        <TableHeader>Chest</TableHeader>
                        <TableHeader>Waist</TableHeader>
                        <TableHeader>Hips</TableHeader>
                      </TableRow>
                    </TableHead>
                    <tbody>
                      {womensApparelSizes.map((size, index) => (
                        <TableRow key={index}>
                          <HighlightCell>{size.size}</HighlightCell>
                          <TableCell>{size.chest}"</TableCell>
                          <TableCell>{size.waist}"</TableCell>
                          <TableCell>{size.hips}"</TableCell>
                        </TableRow>
                      ))}
                    </tbody>
                  </Table>
                </TableContainer>

                <InfoBox>
                  <InfoTitle>Apparel Fit Guide</InfoTitle>
                  <InfoText>
                    Our athletic apparel is designed with a modern, slightly
                    fitted silhouette. If you prefer a looser fit or are between
                    sizes, we recommend sizing up. Performance fabrics have a
                    slight stretch for comfort during activity.
                  </InfoText>
                </InfoBox>
              </>
            )}

            {activeTab === "how-to-measure" && (
              <MeasurementSection>
                <SectionTitle>How to Measure Yourself</SectionTitle>
                <Text>
                  For the most accurate measurements, use a soft measuring tape.
                  Have someone help you if possible, especially for chest and
                  back measurements. Wear lightweight clothes during measuring.
                </Text>

                <StepGrid>
                  <StepCard>
                    <StepNumber>1</StepNumber>
                    <StepTitle>Chest / Bust</StepTitle>
                    <StepText>
                      Measure at the fullest part of your chest, keeping the
                      tape horizontal and wrapped around your back.
                    </StepText>
                  </StepCard>

                  <StepCard>
                    <StepNumber>2</StepNumber>
                    <StepTitle>Waist</StepTitle>
                    <StepText>
                      Measure around your natural waistline, at the narrowest
                      part of your torso, typically just above the navel.
                    </StepText>
                  </StepCard>

                  <StepCard>
                    <StepNumber>3</StepNumber>
                    <StepTitle>Hips</StepTitle>
                    <StepText>
                      Measure around the fullest part of your hips and buttocks
                      while standing with your feet together.
                    </StepText>
                  </StepCard>

                  <StepCard>
                    <StepNumber>4</StepNumber>
                    <StepTitle>Inseam</StepTitle>
                    <StepText>
                      Measure from the crotch seam to the bottom of your ankle,
                      or to your preferred length.
                    </StepText>
                  </StepCard>

                  <StepCard>
                    <StepNumber>5</StepNumber>
                    <StepTitle>Foot Length</StepTitle>
                    <StepText>
                      Stand on a piece of paper and trace your foot. Measure
                      from the back of the heel to the tip of the longest toe.
                    </StepText>
                  </StepCard>

                  <StepCard>
                    <StepNumber>6</StepNumber>
                    <StepTitle>Foot Width</StepTitle>
                    <StepText>
                      Measure across the widest part of your foot, typically at
                      the ball of the foot.
                    </StepText>
                  </StepCard>
                </StepGrid>

                <InfoBox>
                  <InfoTitle>Measurement Tips</InfoTitle>
                  <InfoText>
                    For the most accurate shoe size, measure your feet in the
                    evening when they tend to be at their largest. Wear the
                    socks you intend to wear with your shoes when measuring.
                    Remember that your feet may be slightly different sizes –
                    always fit to the larger foot.
                  </InfoText>
                </InfoBox>
              </MeasurementSection>
            )}
          </CardContent>
        </Card>

        <HelpSection>
          <HelpCard>
            <HelpTitle>
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M9.09 9.00001C9.3251 8.33167 9.78915 7.76811 10.4 7.40914C11.0108 7.05016 11.7289 6.91894 12.4272 7.03872C13.1255 7.1585 13.7588 7.52153 14.2151 8.06353C14.6713 8.60553 14.9211 9.29152 14.92 10C14.92 12 11.92 13 11.92 13"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M12 17H12.01"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Need Sizing Help?
            </HelpTitle>
            <Text>
              Our customer service team is ready to help you find the perfect
              fit. Contact us with any questions about sizing or fit.
            </Text>
            <HelpButton href="/contact">Contact Support</HelpButton>
          </HelpCard>
{/* 
          <HelpCard>
            <HelpTitle>
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Live Chat Sizing
            </HelpTitle>
            <Text>
              Chat with our sizing specialists for real-time assistance in
              finding your perfect fit. Available Monday-Friday, 9am-5pm EST.
            </Text>
            <HelpButton href="/chat">Start Live Chat</HelpButton>
          </HelpCard> */}
        </HelpSection>
      </PageWrapper>
    </Container>
  );
};

export default SizeGuide;
