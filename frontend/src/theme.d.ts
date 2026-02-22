import "styled-components";

declare module "styled-components" {
  export interface DefaultTheme {
    // Backgrounds
    background: string;
    backgroundSecondary: string;
    backgroundTertiary: string;

    // Text Colors
    text: string;
    textSecondary: string;
    textMuted: string;
    textDark: string;

    // Primary and Secondary Colors
    primary: string;
    secondary: string;

    // Button Colors
    buttonPrimary: string;
    buttonSecondary: string;
    buttonTextPrimary: string;
    buttonTextSecondary: string;
    buttonHoverPrimary: string;
    buttonHoverSecondary: string;

    // Links
    link: string;
    linkHover: string;
    linkVisited: string;

    // Input Fields
    inputBackground: string;
    inputBorder: string;
    inputText: string;
    inputPlaceholder: string;
    inputFocusBorder: string;

    // Header and Footer
    headerBackground: string;
    headerText: string;
    footerBackground: string;
    footerText: string;

    // Alerts and Messages
    successBackground: string;
    successHoverBackground: string;
    successText: string;
    errorBackground: string;
    errorHoverBackground: string;
    errorText: string;
    warningBackground: string;
    warningText:string;
    infoBackground: string;
    infoText: string;
    // Card and Product Details
    cardBackground: string;
    cardBorder: string;
    cardShadow: string;
    productTitle: string;
    productCategory: string;
    productDescription: string;

    // Border & Shadows
    border: string;
    borderHover: string;
    shadow: string;

    // Scrollbar
    scrollbarBackground: string;
    scrollbarThumb: string;

    // Transitions
    transition: string;

    disabledBackground: string;
    disabledText: string;
    disabledBorder: string;
  }
}
