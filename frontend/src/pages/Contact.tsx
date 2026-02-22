import React, { useState } from "react";
import styled, { keyframes } from "styled-components";

// Types
interface FormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface InputProps {
  hasValue?: boolean;
  isValid?: boolean;
}

// Animations
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const float = keyframes`
  0% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
  100% { transform: translateY(0px); }
`;

const pulse = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
`;

// Styled Components
const Container = styled.section`
  padding: 100px 20px;
  background: ${({ theme }) => theme.backgroundSecondary};
  color: ${({ theme }) => theme.text};
  position: relative;
  overflow: hidden;
  @media (max-width: 768px) {
    padding: 60px 20px;
  }
`;

const Background = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 0;
  opacity: 0.05;
  pointer-events: none;
  background-image: radial-gradient(
      circle at 20% 80%,
      ${({ theme }) => theme.primary} 0%,
      transparent 70%
    ),
    radial-gradient(
      circle at 80% 20%,
      ${({ theme }) => theme.secondary} 0%,
      transparent 70%
    );
`;

const ContentWrapper = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 60px;
  align-items: center;
  @media (max-width: 992px) {
    grid-template-columns: 1fr;
    gap: 40px;
  }
`;

const FormSection = styled.div`
  background: ${({ theme }) => theme.background};
  padding: 40px;
  border-radius: 16px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
  animation: ${fadeIn} 0.8s ease-out;
  @media (max-width: 768px) {
    padding: 30px 20px;
  }
`;

const ContactInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 30px;
  animation: ${fadeIn} 0.8s ease-out 0.2s backwards;
`;

const Heading = styled.h1`
  font-size: 2.8rem;
  font-weight: 700;
  margin-bottom: 10px;
  color: ${({ theme }) => theme.primary};
  position: relative;
  &:after {
    content: "";
    position: absolute;
    bottom: -10px;
    left: 0;
    width: 60px;
    height: 4px;
    background-color: ${({ theme }) => theme.primary};
    border-radius: 2px;
  }
`;

const Subheading = styled.p`
  font-size: 1.2rem;
  color: ${({ theme }) => theme.textSecondary};
  margin-bottom: 30px;
  line-height: 1.6;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  @media (max-width: 576px) {
    grid-template-columns: 1fr;
    gap: 20px;
  }
`;

const InputGroup = styled.div`
  position: relative;
`;

const InputLabel = styled.label<InputProps>`
  position: absolute;
  left: 16px;
  top: ${(props) => (props.hasValue ? "-12px" : "16px")};
  font-size: ${(props) => (props.hasValue ? "0.8rem" : "1rem")};
  color: ${(props) =>
    props.hasValue ? props.theme.primary : props.theme.textSecondary};
  background: ${(props) =>
    props.hasValue ? props.theme.background : "transparent"};
  padding: ${(props) => (props.hasValue ? "0 8px" : "0")};
  pointer-events: none;
  transition: all 0.2s ease;
  z-index: 1;
`;

const Input = styled.input<InputProps>`
  width: 100%;
  padding: 16px;
  font-size: 1rem;
  border: 2px solid
    ${(props) =>
      props.isValid === false
        ? props.theme.errorBackground
        : props.theme.border};
  border-radius: 12px;
  background: ${({ theme }) => theme.inputBackground};
  color: ${({ theme }) => theme.text};
  transition: all 0.3s ease;
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.primary};
    box-shadow: 0 0 0 4px ${({ theme }) => `${theme.primary}20`};
  }
  &:focus + ${InputLabel} {
    top: -12px;
    left: 16px;
    font-size: 0.8rem;
    color: ${({ theme }) => theme.primary};
    background: ${({ theme }) => theme.background};
    padding: 0 8px;
  }
`;

const Textarea = styled.textarea<InputProps>`
  width: 100%;
  padding: 16px;
  font-size: 1rem;
  border: 2px solid
    ${(props) =>
      props.isValid === false
        ? props.theme.errorBackground
        : props.theme.border};
  border-radius: 12px;
  background: ${({ theme }) => theme.inputBackground};
  color: ${({ theme }) => theme.text};
  min-height: 150px;
  resize: vertical;
  transition: all 0.3s ease;
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.primary};
    box-shadow: 0 0 0 4px ${({ theme }) => `${theme.primary}20`};
  }
  &:focus + ${InputLabel} {
    top: -12px;
    left: 16px;
    font-size: 0.8rem;
    color: ${({ theme }) => theme.primary};
    background: ${({ theme }) => theme.background};
    padding: 0 8px;
  }
`;

const ErrorMessage = styled.div`
  color: ${({ theme }) => theme.errorBackground};
  font-size: 0.8rem;
  margin-top: 5px;
  padding-left: 16px;
`;

const Button = styled.button`
  padding: 16px 32px;
  font-size: 1rem;
  font-weight: 600;
  color: white;
  background: ${({ theme }) => theme.primary};
  border: none;
  border-radius: 50px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  margin-top: 10px;
  &:hover {
    background: ${({ theme }) => theme.buttonHoverPrimary};
    transform: translateY(-3px);
    box-shadow: 0 10px 20px ${({ theme }) => `${theme.primary}40`};
  }
  &:active {
    transform: translateY(-1px);
  }
  &:after {
    content: "";
    position: absolute;
    top: 50%;
    left: 50%;
    width: 5px;
    height: 5px;
    background: rgba(255, 255, 255, 0.5);
    opacity: 0;
    border-radius: 100%;
    transform: scale(1, 1) translate(-50%);
    transform-origin: 50% 50%;
  }
  &:focus:not(:active)::after {
    animation: ripple 1s ease-out;
  }
  @keyframes ripple {
    0% {
      transform: scale(0, 0);
      opacity: 0.5;
    }
    20% {
      transform: scale(25, 25);
      opacity: 0.5;
    }
    100% {
      opacity: 0;
      transform: scale(40, 40);
    }
  }
`;

const ContactCard = styled.div`
  margin-bottom: 20px;
  padding: 25px;
  background: ${({ theme }) => theme.cardBackground};
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 20px;
  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 15px 35px rgba(0, 0, 0, 0.1);
  }
`;

const IconWrapper = styled.div`
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: ${({ theme }) => `${theme.primary}15`};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.primary};
  font-size: 1.3rem;
  flex-shrink: 0;
`;

const ContactInfo1 = styled.div`
  display: flex;
  flex-direction: column;
`;

const ContactTitle = styled.h3`
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 5px;
  color: ${({ theme }) => theme.text};
`;

const ContactText = styled.p`
  font-size: 0.95rem;
  color: ${({ theme }) => theme.textSecondary};
  margin: 0;
`;

const SocialLinks = styled.div`
  display: flex;
  gap: 15px;
  margin-top: 30px;
`;

const SocialIcon = styled.a`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: ${({ theme }) => theme.backgroundSecondary};
  color: ${({ theme }) => theme.text};
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  font-size: 1.2rem;
  &:hover {
    background: ${({ theme }) => theme.primary};
    color: white;
    transform: translateY(-3px);
  }
`;

const DecoratedFormTitle = styled.h2`
  font-size: 1.8rem;
  font-weight: 700;
  margin-bottom: 30px;
  color: ${({ theme }) => theme.text};
  text-align: center;
  position: relative;
  &:after {
    content: "";
    position: absolute;
    bottom: -10px;
    left: 50%;
    transform: translateX(-50%);
    width: 50px;
    height: 3px;
    background-color: ${({ theme }) => theme.primary};
    border-radius: 2px;
  }
`;

const SubmitWrapper = styled.div`
  display: flex;
  justify-content: center;
`;

const SuccessMessage = styled.div`
  text-align: center;
  padding: 20px;
  border-radius: 12px;
  background-color: #d4edda;
  color: #155724;
  margin-top: 20px;
  animation: ${pulse} 2s infinite ease-in-out;
`;

// Icon components
const EmailIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
    <polyline points="22,6 12,13 2,6"></polyline>
  </svg>
);

const PhoneIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
  </svg>
);

const LocationIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
    <circle cx="12" cy="10" r="3"></circle>
  </svg>
);

const FacebookIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
  </svg>
);

const TwitterIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"></path>
  </svg>
);

const InstagramIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

const Contact: React.FC = () => {
  const [formValues, setFormValues] = useState<FormValues>({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [errors, setErrors] = useState<Partial<FormValues>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));

    // Clear error when typing
    if (errors[name as keyof FormValues]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<FormValues> = {};

    if (!formValues.name.trim()) {
      newErrors.name = "Name is required";
    }

    if (!formValues.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formValues.email)) {
      newErrors.email = "Email is invalid";
    }

    if (!formValues.subject.trim()) {
      newErrors.subject = "Subject is required";
    }

    if (!formValues.message.trim()) {
      newErrors.message = "Message is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      // Form submission logic would go here
      console.log("Form submitted:", formValues);
      setSubmitted(true);

      // Reset form after submission
      setFormValues({
        name: "",
        email: "",
        subject: "",
        message: "",
      });

      // Hide success message after 3 seconds
      setTimeout(() => {
        setSubmitted(false);
      }, 3000);
    }
  };

  return (
    <Container>
      <Background />
      <ContentWrapper>
        <ContactInfo>
          <div>
            <Heading>Get In Touch</Heading>
            <Subheading>
              Have questions or need assistance? We're here to help! Fill out
              the form and we'll get back to you as soon as possible.
            </Subheading>
          </div>

          <ContactCard>
            <IconWrapper>
              <EmailIcon />
            </IconWrapper>
            <ContactInfo1>
              <ContactTitle>Email Us</ContactTitle>
              <ContactText>support@yourstore.com</ContactText>
            </ContactInfo1>
          </ContactCard>

          <ContactCard>
            <IconWrapper>
              <PhoneIcon />
            </IconWrapper>
            <ContactInfo1>
              <ContactTitle>Call Us</ContactTitle>
              <ContactText>+1 (555) 123-4567</ContactText>
            </ContactInfo1>
          </ContactCard>

          <ContactCard>
            <IconWrapper>
              <LocationIcon />
            </IconWrapper>
            <ContactInfo1>
              <ContactTitle>Visit Us</ContactTitle>
              <ContactText>123 Commerce St, Portland, OR 97205</ContactText>
            </ContactInfo1>
          </ContactCard>

          <SocialLinks>
            <SocialIcon href="#" aria-label="Facebook">
              <FacebookIcon />
            </SocialIcon>
            <SocialIcon href="#" aria-label="Twitter">
              <TwitterIcon />
            </SocialIcon>
            <SocialIcon href="#" aria-label="Instagram">
              <InstagramIcon />
            </SocialIcon>
          </SocialLinks>
        </ContactInfo>

        <FormSection>
          <DecoratedFormTitle>Send Us a Message</DecoratedFormTitle>
          <Form onSubmit={handleSubmit}>
            <FormRow>
              <InputGroup>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  value={formValues.name}
                  onChange={handleChange}
                  hasValue={formValues.name.length > 0}
                  isValid={!errors.name && formValues.name.length > 0}
                />
                <InputLabel
                  htmlFor="name"
                  hasValue={formValues.name.length > 0}
                >
                  Your Name
                </InputLabel>
                {errors.name && <ErrorMessage>{errors.name}</ErrorMessage>}
              </InputGroup>

              <InputGroup>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formValues.email}
                  onChange={handleChange}
                  hasValue={formValues.email.length > 0}
                  isValid={!errors.email && formValues.email.length > 0}
                />
                <InputLabel
                  htmlFor="email"
                  hasValue={formValues.email.length > 0}
                >
                  Your Email
                </InputLabel>
                {errors.email && <ErrorMessage>{errors.email}</ErrorMessage>}
              </InputGroup>
            </FormRow>

            <InputGroup>
              <Input
                id="subject"
                name="subject"
                type="text"
                value={formValues.subject}
                onChange={handleChange}
                hasValue={formValues.subject.length > 0}
                isValid={!errors.subject && formValues.subject.length > 0}
              />
              <InputLabel
                htmlFor="subject"
                hasValue={formValues.subject.length > 0}
              >
                Subject
              </InputLabel>
              {errors.subject && <ErrorMessage>{errors.subject}</ErrorMessage>}
            </InputGroup>

            <InputGroup>
              <Textarea
                id="message"
                name="message"
                value={formValues.message}
                onChange={handleChange}
                hasValue={formValues.message.length > 0}
                isValid={!errors.message && formValues.message.length > 0}
              />
              <InputLabel
                htmlFor="message"
                hasValue={formValues.message.length > 0}
              >
                Your Message
              </InputLabel>
              {errors.message && <ErrorMessage>{errors.message}</ErrorMessage>}
            </InputGroup>

            <SubmitWrapper>
              <Button type="submit">Send Message</Button>
            </SubmitWrapper>

            {submitted && (
              <SuccessMessage>
                Thank you! Your message has been sent successfully.
              </SuccessMessage>
            )}
          </Form>
        </FormSection>
      </ContentWrapper>
    </Container>
  );
};

export default Contact;
