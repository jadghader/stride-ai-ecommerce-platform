import { DefaultTheme } from "styled-components";

export const darkTheme: DefaultTheme = {
  background: "#121212", // Dark background
  backgroundSecondary: "#1d1d1d", // Darker gray background
  backgroundTertiary: "#333333", // Even darker gray for cards

  text: "#ffffff", // White text
  textSecondary: "#b0b0b0", // Light gray text
  textMuted: "#888888", // Muted text for placeholders or secondary text
  textDark: "#e0e0e0", // Slightly darker text for headings

  primary: "#007bff", // Blue primary color
  secondary: "#6c757d", // Gray secondary color

  buttonPrimary: "#007bff", // Blue button color
  buttonSecondary: "#6c757d", // Gray secondary button color
  buttonTextPrimary: "#ffffff", // White text on primary buttons
  buttonTextSecondary: "#ffffff", // White text on secondary buttons
  buttonHoverPrimary: "#0056b3", // Darker blue for hover on primary button
  buttonHoverSecondary: "#5a6268", // Darker gray for hover on secondary button

  link: "#007bff", // Blue link color
  linkHover: "#0056b3", // Darker blue on hover
  linkVisited: "#6610f2", // Purple visited links

  inputBackground: "#333333", // Dark input background
  inputBorder: "#495057", // Border color for inputs
  inputText: "#ffffff", // White text inside input fields
  inputPlaceholder: "#b0b0b0", // Placeholder text color
  inputFocusBorder: "#80bdff", // Focused border color

  headerBackground: "#1d1d1d", // Dark header background
  headerText: "#ffffff", // White text for header

  footerBackground: "#343a40", // Dark footer background
  footerText: "#f8f9fa", // Light footer text

  successBackground: "#28a745", // Green for success messages
  successHoverBackground: "#218838", // Darker green for hover effect
  successText: "#ffffff", // White text for success messages
  errorBackground: "#dc3545", // Red for error messages
  errorText: "#ffffff", // White text for error messages
  errorHoverBackground: "#c82333", // Darker red for hover effect
  warningText: "#fef3c7",
  warningBackground: "#92400e",
  infoText: "#dbeafe",
  infoBackground: "#1e40af",
  cardBackground: "#333333", // Dark card background
  cardBorder: "#495057", // Darker border color for cards
  cardShadow: "0 0.125rem 0.25rem rgba(0, 0, 0, 0.075)", // Dark shadow for cards

  productTitle: "#ffffff", // White text for product titles
  productCategory: "#b0b0b0", // Light gray for product categories
  productDescription: "#e0e0e0", // Slightly lighter text for product descriptions

  border: "#495057", // Dark border color
  borderHover: "#007bff", // Blue border on hover

  shadow: "0 0.125rem 0.25rem rgba(0, 0, 0, 0.075)", // Dark shadow effect

  scrollbarBackground: "#333333", // Dark scrollbar background
  scrollbarThumb: "#007bff", // Blue scrollbar thumb

  transition: "all 0.3s ease", // Smooth transition effect
  disabledBackground: "#444444", // Dark gray for disabled input background
  disabledText: "#888888", // Light gray text for disabled inputs
  disabledBorder: "#666666", // Darker gray border for disabled inputs
};
