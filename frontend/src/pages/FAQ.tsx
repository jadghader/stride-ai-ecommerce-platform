import React, { useState } from "react";
import styled from "styled-components";
import { ExpandMore, ExpandLess, Search } from "@mui/icons-material";
import { NavLink } from "react-router-dom";

// Types
interface QuestionItemProps {
  open: boolean;
}

interface CategoryProps {
  active: boolean;
}

// Styled Components
const Container = styled.section`
  padding: 100px 20px;
  background-color: ${({ theme }) => theme.backgroundSecondary};
  color: ${({ theme }) => theme.text};
  box-sizing: border-box;
`;

const HeaderSection = styled.div`
  text-align: center;
  max-width: 800px;
  margin: 0 auto 60px;
`;

const Heading = styled.h1`
  font-size: 3.2rem;
  margin-bottom: 20px;
  color: ${({ theme }) => theme.primary};
  text-transform: uppercase;
  letter-spacing: 2px;
  font-weight: 800;
`;

const Subtitle = styled.p`
  font-size: 1.2rem;
  margin-bottom: 40px;
  color: ${({ theme }) => theme.textSecondary};
  line-height: 1.6;
`;

const SearchContainer = styled.div`
  display: flex;
  align-items: center;
  max-width: 600px;
  margin: 0 auto 50px;
  position: relative;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 16px 24px;
  padding-left: 50px;
  border-radius: 100px;
  border: 1px solid ${({ theme }) => theme.border};
  background-color: ${({ theme }) => theme.background};
  color: ${({ theme }) => theme.text};
  font-size: 1.1rem;
  transition: all 0.3s ease;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.05);

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.primary};
    box-shadow: 0 6px 12px rgba(0, 0, 0, 0.1);
  }
`;

const SearchIconWrapper = styled.div`
  position: absolute;
  left: 20px;
  color: ${({ theme }) => theme.textSecondary};
`;

const CategoriesContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin-bottom: 40px;
`;

const Category = styled.button<CategoryProps>`
  padding: 10px 18px;
  border-radius: 100px;
  border: none;
  background-color: ${({ theme, active }) =>
    active ? theme.primary : theme.background};
  color: ${({ theme, active }) => (active ? "white" : theme.text)};
  font-weight: ${({ active }) => (active ? "600" : "400")};
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 0.95rem;
  box-shadow: ${({ active }) =>
    active
      ? "0 4px 10px rgba(0, 0, 0, 0.15)"
      : "0 2px 5px rgba(0, 0, 0, 0.05)"};

  &:hover {
    background-color: ${({ theme, active }) =>
      active ? theme.primary : theme.backgroundTertiary};
    transform: translateY(-2px);
  }
`;

const ContentContainer = styled.div`
  max-width: 1000px;
  margin: 0 auto;
`;

const QuestionContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const QuestionWrapper = styled.div`
  background-color: ${({ theme }) => theme.background};
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;

  &:hover {
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
    transform: translateY(-3px);
  }
`;

const QuestionItem = styled.div<QuestionItemProps>`
  padding: 24px 30px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: ${({ open, theme }) =>
    open ? `1px solid ${theme.border}` : "none"};
`;

const QuestionText = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
  flex: 1;
  text-align: left;
`;

const IconWrapper = styled.div<QuestionItemProps>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: ${({ theme, open }) =>
    open ? theme.primary : theme.backgroundTertiary};
  color: ${({ open }) => (open ? "white" : "inherit")};
  transition: all 0.3s ease;
`;

const Answer = styled.div<{ open: boolean }>`
  font-size: 1.1rem;
  line-height: 1.8;
  max-height: ${({ open }) => (open ? "1000px" : "0")};
  opacity: ${({ open }) => (open ? 1 : 0)};
  overflow: hidden;
  transition: max-height 0.5s ease, opacity 0.3s ease, padding 0.3s ease;
  padding: ${({ open }) => (open ? "0 30px 24px" : "0 30px")};
  color: ${({ theme }) => theme.textSecondary};
  margin-top: 5px;
`;

const SupportSection = styled.div`
  text-align: center;
  margin-top: 60px;
  padding: 30px;
  background: linear-gradient(
    to right,
    ${({ theme }) => theme.backgroundSecondary},
    ${({ theme }) => theme.background}
  );
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
`;

const SupportHeading = styled.h3`
  font-size: 1.6rem;
  margin-bottom: 15px;
  color: ${({ theme }) => theme.primary};
`;

const SupportText = styled.p`
  margin-bottom: 30px;
  font-size: 1.1rem;
`;

const SupportButton = styled(NavLink)`
  background-color: ${({ theme }) => theme.primary};
  color: white;
  border: none;
  padding: 12px 28px;
  border-radius: 100px;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background-color: ${({ theme }) =>
      theme.buttonHoverPrimary || theme.primary};
    transform: translateY(-2px);
    box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
  }
`;

// Component
const FAQ = () => {
  const [openQuestion, setOpenQuestion] = useState<number | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [searchTerm, setSearchTerm] = useState<string>("");

  const categories = [
    "All",
    "Products",
    "Orders",
    "Shipping",
    "Returns",
    "Membership",
  ];

  const faqItems = [
    {
      question: "What technologies are used in your performance shoes?",
      answer:
        "Our performance shoes incorporate state-of-the-art technologies including responsive cushioning systems, breathable mesh uppers, and carbon fiber plates for energy return. We use eco-friendly materials where possible and design each shoe to optimize athletic performance while providing maximum comfort. Different models feature specialized technologies for specific activities like running, basketball, or training.",
      category: "Products",
    },
    {
      question: "How do I find my correct shoe size?",
      answer:
        "We recommend measuring your feet in the evening when they're at their largest. Stand on a piece of paper, trace your foot, and measure the length from heel to toe. Compare with our size chart online. Remember that different shoe models may fit differently, so check the product page for specific sizing recommendations. Our customer service team can also provide guidance for specific models or if you're between sizes.",
      category: "Products",
    },
    {
      question: "Are your products sustainable?",
      answer:
        "We're committed to sustainability across our product line. Many of our products use recycled polyester made from plastic bottles, organic cotton, and other eco-friendly materials. We're continuously working to reduce our carbon footprint and have pledged to use 100% renewable energy in our operations by 2026. Look for our special 'Eco-Conscious' tag on products that meet our highest sustainability standards.",
      category: "Products",
    },
    {
      question: "How do I track my order?",
      answer:
        "Once your order ships, you'll receive a shipping confirmation email with your tracking number. Click the tracking link in the email or sign in to your account on our website and go to the 'Order History' section. There you can view real-time tracking information. Our app also provides push notifications for order updates. If you haven't received tracking information within 2 business days of your order, please contact our support team.",
      category: "Orders",
    },
    {
      question: "What is your estimated delivery time?",
      answer:
        "Standard domestic shipping typically takes 3-5 business days. Express shipping delivers within 1-2 business days. International shipping varies by destination, ranging from 7-14 business days. During high-volume periods like holidays, delivery times may be slightly longer. Custom or personalized products may require additional processing time before shipping. You can see the estimated delivery date at checkout before completing your purchase.",
      category: "Shipping",
    },
    {
      question: "Do you offer international shipping?",
      answer:
        "Yes, we ship to over 120 countries worldwide. International shipping rates and delivery times vary by destination. Import duties and taxes are not included in the product price or shipping cost and will be collected upon delivery. You can view all available shipping options and costs during checkout after entering your shipping address. We use DHL and FedEx for most international shipments to ensure reliable tracking and delivery.",
      category: "Shipping",
    },
    {
      question: "What is your return policy?",
      answer:
        "We offer a 30-day return policy for unworn, unwashed items with original tags attached and in original packaging. For footwear, we even allow returns after you've tested them (indoors only). Create a return through your account or our returns portal. We provide free return shipping labels for domestic orders. Once we receive your return, refunds typically process within 5-7 business days. Sale items and customized products may have special return restrictions noted on the product page.",
      category: "Returns",
    },
    {
      question: "How do I exchange an item for a different size?",
      answer:
        "To exchange an item, initiate a return through your account and select 'Exchange' as the reason. Add the replacement item and size to your cart and complete checkout (you won't be charged twice - the original payment will be transferred once we receive your return). If your desired size isn't available, complete a standard return for a refund and place a new order. For faster service, you can also purchase the new size immediately and return the original item for a refund.",
      category: "Returns",
    },
    {
      question: "What are the benefits of becoming a member?",
      answer:
        "Membership is free and includes exclusive benefits like free standard shipping on all orders, early access to new product releases, personalized recommendations, and birthday rewards. Members also earn points on purchases that can be redeemed for discounts. Our premium tier members receive invitations to special events, access to limited editions, and dedicated customer service. You can easily sign up online or through our mobile app.",
      category: "Membership",
    },
    {
      question: "How do I clean and maintain my products?",
      answer:
        "For most apparel, machine wash cold with similar colors and tumble dry on low heat. For shoes, remove excess dirt with a soft brush, then hand wash with mild soap and lukewarm water. Air dry at room temperature away from direct heat. Specialty items like leather products may require specific care instructions that can be found on the product tag or product page. Proper care extends the life of your products and maintains their performance features.",
      category: "Products",
    },
  ];

  const toggleQuestion = (index: number) => {
    setOpenQuestion(openQuestion === index ? null : index);
  };

  const filteredFAQs = faqItems.filter((item) => {
    const matchesCategory =
      activeCategory === "All" || item.category === activeCategory;
    const matchesSearch =
      item.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <Container>
      <HeaderSection>
        <Heading>Frequently Asked Questions</Heading>
        <Subtitle>
          Find answers to the most common questions about our products, orders,
          shipping, and more. Can't find what you're looking for? Contact our
          support team.
        </Subtitle>
      </HeaderSection>

      <SearchContainer>
        <SearchIconWrapper>
          <Search />
        </SearchIconWrapper>
        <SearchInput
          type="text"
          placeholder="Search for answers..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </SearchContainer>

      <CategoriesContainer>
        {categories.map((category, index) => (
          <Category
            key={index}
            active={activeCategory === category}
            onClick={() => setActiveCategory(category)}
          >
            {category}
          </Category>
        ))}
      </CategoriesContainer>

      <ContentContainer>
        <QuestionContainer>
          {filteredFAQs.length > 0 ? (
            filteredFAQs.map((item, index) => (
              <QuestionWrapper key={index}>
                <QuestionItem
                  open={openQuestion === index}
                  onClick={() => toggleQuestion(index)}
                >
                  <QuestionText>{item.question}</QuestionText>
                  <IconWrapper open={openQuestion === index}>
                    {openQuestion === index ? (
                      <ExpandLess fontSize="small" />
                    ) : (
                      <ExpandMore fontSize="small" />
                    )}
                  </IconWrapper>
                </QuestionItem>
                <Answer open={openQuestion === index}>{item.answer}</Answer>
              </QuestionWrapper>
            ))
          ) : (
            <div style={{ textAlign: "center", padding: "40px 0" }}>
              No results found. Try a different search term or category.
            </div>
          )}
        </QuestionContainer>

        <SupportSection>
          <SupportHeading>Still have questions?</SupportHeading>
          <SupportText>
            Our support team is here to help you with any questions or concerns
            you might have.
          </SupportText>
          <SupportButton to="/contact">Contact Support</SupportButton>
        </SupportSection>
      </ContentContainer>
    </Container>
  );
};

export default FAQ;
