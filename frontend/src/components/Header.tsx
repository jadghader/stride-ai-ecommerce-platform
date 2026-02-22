import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

// Material-UI icons
import {
  Search as SearchIcon,
  Person as PersonIcon,
  LightMode as LightModeIcon,
  DarkMode as DarkModeIcon,
  ShoppingCart as ShoppingCartIcon,
  Favorite as FavoriteIcon,
  AccountCircle as AccountCircleIcon, // Human icon for logged-in users
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../store";
import { toggleTheme } from "../store/themeSlice";

// Styled components
const HeaderContainer = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: ${({ theme }) => theme.background};
  border-bottom: 1px solid ${({ theme }) => theme.border};
  position: sticky;
  top: 0;
  z-index: 1000;
  width: 100%;
`;

const Logo = styled.h1`
  font-size: 1.8rem;
  font-weight: 700;
  color: ${({ theme }) => theme.primary};
  cursor: pointer;

  @media (max-width: 768px) {
    font-size: 1.5rem;
  }
`;

const LogoLink = styled(Link)`
  text-decoration: none;
  color: ${({ theme }) => theme.primary};

  &:hover {
    color: ${({ theme }) =>
      theme.primary}; /* Optional: maintain same color on hover */
  }
`;

const IconContainer = styled.div`
  display: flex;
  gap: 20px;
  align-items: center;
  justify-content: flex-end; /* Align all icons to the right */

  /* Mobile responsiveness */
  @media (max-width: 768px) {
    gap: 15px;
  }
`;

const IconButton = styled.button`
  background: transparent;
  border: none;
  color: ${({ theme }) => theme.text};
  font-size: 1.5rem;
  cursor: pointer;
  transition: color 0.3s ease, transform 0.3s ease;

  &:hover {
    color: ${({ theme }) => theme.primary};
    transform: scale(1.1);
  }
`;

const ThemeSwitchButton = styled(IconButton)`
  font-size: 1.7rem;
`;

const Header: React.FC = () => {
  const dispatch = useDispatch();
  const isDarkMode = useSelector(
    (state: RootState) => state.theme.mode === "dark"
  );
  const accessToken = useSelector((state: RootState) => state.auth.accessToken); // Assuming you have a 'auth' slice with 'accessToken'

  const handleThemeSwitch = () => {
    dispatch(toggleTheme());
  };

  return (
    <HeaderContainer>
      <LogoLink to="/">
        <Logo>Stride</Logo>
      </LogoLink>

      {/* Icons */}
      <IconContainer>
        {accessToken ? (
          <>
            <Link to="/profile/info">
              <IconButton>
                <AccountCircleIcon />
              </IconButton>
            </Link>

            <Link to="/profile/cart">
              <IconButton>
                <ShoppingCartIcon />
              </IconButton>
            </Link>

            <Link to="/profile/wishlist">
              <IconButton>
                <FavoriteIcon />
              </IconButton>
            </Link>
          </>
        ) : (
          // If not logged in, show login icon
          <Link to="/login">
            <IconButton>
              <PersonIcon />
            </IconButton>
          </Link>
        )}

        {/* Theme Toggle */}
        <ThemeSwitchButton onClick={handleThemeSwitch}>
          {isDarkMode ? <LightModeIcon /> : <DarkModeIcon />}
        </ThemeSwitchButton>
      </IconContainer>
    </HeaderContainer>
  );
};

export default Header;
