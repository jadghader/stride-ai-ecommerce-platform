import React, { useEffect, useState } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import styled from "styled-components";
import { clearTokens } from "../store/authSlice";
import { persistor } from "../store/index";
import { useDispatch } from "react-redux";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import InfoIcon from "@mui/icons-material/Info";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import FavoriteIcon from "@mui/icons-material/Favorite";
import AccountBoxIcon from "@mui/icons-material/AccountBox";
import LogoutIcon from "@mui/icons-material/Logout";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";

// Define prop types for styled components
interface SidebarProps {
  $isOpen: boolean;
}

interface TextVisibilityProps {
  $isVisible: boolean;
}

const ProfileContainer = styled.div`
  display: flex;
  position: relative;
`;

const Sidebar = styled.div<SidebarProps>`
  background-color: ${({ theme }) => theme.background};
  border-right: 1px solid ${({ theme }) => theme.border};
  color: ${({ theme }) => theme.text};
  display: flex;
  flex-direction: column;
  gap: 15px;
  transition: width 0.3s ease, transform 0.3s ease;
  overflow-x: hidden;
  padding: 20px;

  /* Mobile: completely hidden when closed, fully visible when open */
  @media (max-width: 768px) {
    position: fixed;
    left: 0;
    top: 0;
    height: 100%;
    width: 250px;
    z-index: 1000;
    transform: translateX(${({ $isOpen }) => ($isOpen ? "0" : "-100%")});
  }

  /* Desktop: always expanded */
  @media (min-width: 769px) {
    position: relative;
    width: 250px;
    min-height: calc(100vh - 30px);
  }
`;
const ToggleButton = styled.button`
  position: fixed;
  bottom: 30px;
  right: 20px; /* Changed from left to right */
  background-color: ${({ theme }) => theme.primary};
  color: white;
  border: none;
  padding: 10px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1001;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);

  @media (min-width: 769px) {
    display: none; /* Hide toggle button on desktop */
  }
`;

const LinkIcon = styled.span`
  min-width: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const LinkText = styled.span<TextVisibilityProps>`
  @media (max-width: 768px) {
    opacity: ${({ $isVisible }) => ($isVisible ? "1" : "0")};
    visibility: ${({ $isVisible }) => ($isVisible ? "visible" : "hidden")};
    transition: opacity 0.3s ease, visibility 0.3s ease;
  }
`;

const SidebarLink = styled(Link)`
  text-decoration: none;
  font-size: 1.1rem;
  color: ${({ theme }) => theme.text};
  padding: 10px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 10px;
  white-space: nowrap;

  &:hover {
    background-color: ${({ theme }) => theme.primary};
    color: ${({ theme }) => theme.background};
  }
`;

const LogoutButton = styled.button`
  width: 100%;
  padding: 14px;
  background: ${({ theme }) => theme.errorBackground};
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  font-size: 16px;
  transition: background-color 0.3s ease;
  display: flex;
  align-items: center;
  gap: 10px;
  /* Removed margin-top: auto; to fix spacing issue */

  &:hover {
    background-color: ${({ theme }) => theme.errorHoverBackground};
  }
`;

const SidebarContent = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
`;

const NavLinks = styled.div`
  display: flex;
  flex-direction: column;
  gap: 15px;
`;

const Content = styled.div`
  flex: 1;
  padding: 20px;

  @media (max-width: 768px) {
    margin-left: 0; /* No space needed when sidebar is fully hidden */
  }

  @media (min-width: 769px) {
    margin-left: 0; /* No extra margin needed on desktop */
  }
`;

const Profile = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    const currentPath = window.location.pathname;
    if (currentPath === "/profile") {
      navigate("/profile/info");
    }

    // Always collapse sidebar on mobile by default
    const handleResize = () => {
      if (window.innerWidth <= 768) {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    handleResize(); // Initialize state based on current window size

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [navigate]);

  const handleLogout = () => {
    dispatch(clearTokens());
    persistor.purge();
    navigate("/login");
  };

  return (
    <ProfileContainer>
      <Sidebar $isOpen={isSidebarOpen}>
        <SidebarContent>
          <NavLinks>
            <SidebarLink to="/profile/info">
              <LinkIcon>
                <InfoIcon />
              </LinkIcon>
              <LinkText $isVisible={isSidebarOpen}>Info</LinkText>
            </SidebarLink>
            <SidebarLink to="/profile/addresses">
              <LinkIcon>
                <AccountBoxIcon />
              </LinkIcon>
              <LinkText $isVisible={isSidebarOpen}>Addresses</LinkText>
            </SidebarLink>
            <SidebarLink to="/profile/cart">
              <LinkIcon>
                <ShoppingCartIcon />
              </LinkIcon>
              <LinkText $isVisible={isSidebarOpen}>Cart</LinkText>
            </SidebarLink>
            <SidebarLink to="/profile/wishlist">
              <LinkIcon>
                <FavoriteIcon />
              </LinkIcon>
              <LinkText $isVisible={isSidebarOpen}>Wishlist</LinkText>
            </SidebarLink>
            <SidebarLink to="/profile/orders">
              <LinkIcon>
                <ShoppingBagIcon />
              </LinkIcon>
              <LinkText $isVisible={isSidebarOpen}>Orders</LinkText>
            </SidebarLink>
            <LogoutButton onClick={handleLogout} style={{ marginTop: "15px" }}>
              <LinkIcon>
                <LogoutIcon />
              </LinkIcon>
              <LinkText $isVisible={isSidebarOpen}>Logout</LinkText>
            </LogoutButton>
          </NavLinks>
        </SidebarContent>
      </Sidebar>

      {/* Toggle button positioned on the right side now */}
      <ToggleButton onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
        {isSidebarOpen ? <CloseIcon /> : <MenuIcon />}
      </ToggleButton>

      <Content>
        <Outlet />
      </Content>
    </ProfileContainer>
  );
};

export default Profile;
