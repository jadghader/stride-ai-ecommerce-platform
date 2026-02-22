import React, { useState, useEffect } from "react";
import { NavLink, Outlet } from "react-router-dom";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import { persistor, RootState } from "../store";
import { useDispatch, useSelector } from "react-redux";
import { clearTokens } from "../store/authSlice";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import LogoutIcon from "@mui/icons-material/Logout";
import CategoryIcon from "@mui/icons-material/Category";
import InventoryIcon from "@mui/icons-material/Inventory";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import PeopleIcon from "@mui/icons-material/People";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart"; // Added for Orders
import DashboardIcon from "@mui/icons-material/Dashboard"; // Added for Dashboard

// Types
interface SidebarProps {
  $isOpen: boolean;
}

// Animation keyframes
const fadeIn = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;

const slideIn = `
  @keyframes slideIn {
    from { transform: translateX(-100%); }
    to { transform: translateX(0); }
  }
`;

// Layout components
const LayoutContainer = styled.div`
  display: flex;
  position: relative;
  min-height: 100vh;
  ${fadeIn}
  animation: fadeIn 0.5s ease-out;
`;

const Sidebar = styled.div<SidebarProps>`
  background-color: ${({ theme }) => theme.background};
  border-right: 1px solid ${({ theme }) => theme.border};
  color: ${({ theme }) => theme.text};
  display: flex;
  flex-direction: column;
  transition: all 0.3s ease;
  overflow-x: hidden;
  box-shadow: ${({ $isOpen }) =>
    $isOpen ? "0 0 15px rgba(0, 0, 0, 0.1)" : "none"};

  /* Mobile styles */
  @media (max-width: 768px) {
    position: fixed;
    left: 0;
    top: 0;
    height: 100%;
    width: 260px;
    z-index: 1000;
    transform: translateX(${({ $isOpen }) => ($isOpen ? "0" : "-100%")});
    animation: ${({ $isOpen }) => ($isOpen ? slideIn : "none")} 0.3s ease-out;
  }

  /* Desktop styles */
  @media (min-width: 769px) {
    position: relative;
    width: 250px;
    min-height: 100vh;
  }
`;

const Overlay = styled.div<SidebarProps>`
  display: ${({ $isOpen }) => ($isOpen ? "block" : "none")};
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 999;
  transition: opacity 0.3s ease;
  opacity: ${({ $isOpen }) => ($isOpen ? 1 : 0)};

  @media (min-width: 769px) {
    display: none;
  }
`;

const Main = styled.main`
  flex: 1;
  padding: 20px;
  overflow-x: auto;
  background-color: ${({ theme }) => theme.background || "#f9fafb"};
`;

const SidebarContent = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 20px;
`;

const NavLinks = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: auto;
`;

const NavItem = styled(NavLink)`
  color: ${({ theme }) => theme.textSecondary || theme.text};
  text-decoration: none;
  padding: 12px 16px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 12px;
  font-weight: 500;
  transition: all 0.2s ease;

  &.active {
    color: ${({ theme }) => theme.primary};
    background-color: ${({ theme }) =>
      theme.cardBackground || "rgba(0, 0, 0, 0.05)"};
    font-weight: 600;
  }
`;

const LinkIcon = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  color: inherit;
`;

const LinkText = styled.span`
  color: inherit;
`;

const NavSection = styled.div`
  margin-top: 20px;

  &:first-child {
    margin-top: 0;
  }
`;

const SectionTitle = styled.div`
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  color: ${({ theme }) => theme.textMuted || "#6b7280"};
  padding: 0 16px;
  margin-bottom: 8px;
`;

const LogoutButton = styled.button`
  width: 100%;
  padding: 12px;
  background: ${({ theme }) => theme.errorBackground || "#f44336"};
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  font-size: 16px;
  transition: background-color 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 20px;

  &:hover {
    background-color: ${({ theme }) => theme.errorHoverBackground || "#d32f2f"};
  }
`;

const ToggleButton = styled.button`
  position: fixed;
  bottom: 30px;
  right: 20px;
  background-color: ${({ theme }) => theme.buttonPrimary};
  color: white;
  border: none;
  padding: 12px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 998;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
  transition: transform 0.2s ease, background-color 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme.buttonHoverPrimary || "#0056b3"};
    transform: scale(1.05);
  }

  @media (min-width: 769px) {
    display: none;
  }
`;

const AdminLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const role = useSelector((state: RootState) => state.auth.role);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const handleLogout = () => {
    dispatch(clearTokens());
    persistor.purge();
    navigate("/admin/login");
  };

  useEffect(() => {
    const currentPath = window.location.pathname;
    if (currentPath === "/admin") {
      navigate("/admin/categories");
    }

    const handleResize = () => {
      if (window.innerWidth <= 768) {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [navigate]);

  return (
    <LayoutContainer>
      <Overlay
        $isOpen={isSidebarOpen}
        onClick={() => setIsSidebarOpen(false)}
      />

      <Sidebar $isOpen={isSidebarOpen}>
        <SidebarContent>
          <NavLinks>
            <NavSection>
              <SectionTitle>Overview</SectionTitle>
              <NavItem
                to="/admin/dashboard"
                onClick={() => setIsSidebarOpen(false)}
              >
                <LinkIcon>
                  <DashboardIcon />
                </LinkIcon>
                <LinkText>Dashboard</LinkText>
              </NavItem>
            </NavSection>
            <NavSection>
              <SectionTitle>Catalog</SectionTitle>
              <NavItem
                to="/admin/categories"
                onClick={() => setIsSidebarOpen(false)}
              >
                <LinkIcon>
                  <CategoryIcon />
                </LinkIcon>
                <LinkText>Manage Categories</LinkText>
              </NavItem>

              <NavItem
                to="/admin/products"
                onClick={() => setIsSidebarOpen(false)}
              >
                <LinkIcon>
                  <InventoryIcon />
                </LinkIcon>
                <LinkText>Manage Products</LinkText>
              </NavItem>
            </NavSection>
            {/* Added Orders Section */}
            <NavSection>
              <SectionTitle>Orders</SectionTitle>
              <NavItem
                to="/admin/orders"
                onClick={() => setIsSidebarOpen(false)}
              >
                <LinkIcon>
                  <ShoppingCartIcon />
                </LinkIcon>
                <LinkText>Manage Orders</LinkText>
              </NavItem>
            </NavSection>
            {/* Conditional sections based on role */}
            {role === "super_admin" && (
              <NavSection>
                <SectionTitle>Administration</SectionTitle>
                <NavItem
                  to="/admin/admin-users"
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <LinkIcon>
                    <AdminPanelSettingsIcon />
                  </LinkIcon>
                  <LinkText>Manage Admin Users</LinkText>
                </NavItem>

                <NavItem
                  to="/admin/customers"
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <LinkIcon>
                    <PeopleIcon />
                  </LinkIcon>
                  <LinkText>Manage Customers</LinkText>
                </NavItem>
              </NavSection>
            )}

            {role === "admin" && (
              <NavSection>
                <SectionTitle>Users</SectionTitle>
                <NavItem
                  to="/admin/customers"
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <LinkIcon>
                    <PeopleIcon />
                  </LinkIcon>
                  <LinkText>Manage Customers</LinkText>
                </NavItem>
              </NavSection>
            )}
          </NavLinks>

          <LogoutButton onClick={handleLogout}>
            <LogoutIcon />
            Logout
          </LogoutButton>
        </SidebarContent>
      </Sidebar>

      <Main>
        <Outlet />
      </Main>

      <ToggleButton onClick={toggleSidebar}>
        {isSidebarOpen ? <CloseIcon /> : <MenuIcon />}
      </ToggleButton>
    </LayoutContainer>
  );
};

export default AdminLayout;
