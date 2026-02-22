import { DefaultTheme } from "styled-components";

export const lightTheme: DefaultTheme = {
  background: "#ffffff", // White background
  backgroundSecondary: "#f4f4f4", // Light gray background
  backgroundTertiary: "#e8e8e8", // Slightly darker gray for cards, etc.

  text: "#333333", // Dark text
  textSecondary: "#777777", // Lighter gray text
  textMuted: "#aaa", // Muted text for placeholders or secondary text
  textDark: "#111111", // Very dark text for headings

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

  inputBackground: "#f8f9fa", // Light input background
  inputBorder: "#ced4da", // Border color for inputs
  inputText: "#495057", // Text inside input fields
  inputPlaceholder: "#6c757d", // Placeholder text color
  inputFocusBorder: "#80bdff", // Focused border color

  headerBackground: "#f8f9fa", // Light header background
  headerText: "#495057", // Dark header text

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

  cardBackground: "#ffffff", // White card background
  cardBorder: "#ced4da", // Light border color for cards
  cardShadow: "0 0.125rem 0.25rem rgba(0, 0, 0, 0.075)", // Light shadow for cards

  productTitle: "#333333", // Dark text for product title
  productCategory: "#6c757d", // Gray for product category
  productDescription: "#495057", // Darker text for product description

  border: "#ced4da", // Light border color
  borderHover: "#007bff", // Blue border on hover

  shadow: "0 0.125rem 0.25rem rgba(0, 0, 0, 0.075)", // Light shadow effect

  scrollbarBackground: "#e9ecef", // Light scrollbar background
  scrollbarThumb: "#007bff", // Blue scrollbar thumb

  transition: "all 0.3s ease", // Smooth transition effect
  // Disabled state colors
  disabledBackground: "#f0f0f0", // Light gray for disabled input background
  disabledText: "#b0b0b0", // Muted text color for disabled inputs
  disabledBorder: "#dcdcdc", // Light gray border for disabled inputs
};
