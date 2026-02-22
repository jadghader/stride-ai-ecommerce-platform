import { createGlobalStyle } from "styled-components";

const GlobalStyle = createGlobalStyle`
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  html, body {
    width: 100%;
    overflow-x: hidden; /* Disable horizontal scroll */
    overflow-y: auto; /* Allow vertical scroll only if needed */
    }

  body {
    font-family: 'Montserrat', sans-serif;  // Set the global font to Montserrat
    background-color: ${({ theme }) => theme.background};
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    transition: background-color 0.3s ease, color 0.3s ease;
  }

  h1, h2, h3 {
    font-family: 'Montserrat', sans-serif;  // Set the font for headings as Montserrat
  }

  a {
    text-decoration: none;
    color: inherit;
  }

  #root {
    width: 100%;
    height: 100%;
    
  }
      .toast-notification {
    position: fixed;
    bottom: 2rem;
    right: 2rem;
    padding: 1rem 1.5rem;
    background-color: #10b981;
    color: white;
    border-radius: 0.375rem;
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
    font-weight: 500;
    z-index: 9999;
    transition: opacity 0.5s ease;
    animation: slideInRight 0.3s ease-out;
  }
  
  @keyframes slideInRight {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

`;

export default GlobalStyle;
