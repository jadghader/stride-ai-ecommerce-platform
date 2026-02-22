import { useSelector } from "react-redux";
import { ThemeProvider } from "styled-components";
import { Routes, Route, Navigate } from "react-router-dom";
import { darkTheme } from "./themes/dark";
import { lightTheme } from "./themes/light";
import GlobalStyle from "./styles/GlobalStyle";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import VerifyEmail from "./pages/VerifyEmail";
import Profile from "./pages/Profile";
import ProfileAddresses from "./pages/ProfileAddresses";
import ProfileCart from "./pages/ProfileCart";
import ProfileWishlist from "./pages/ProfileWishlist";
import ProfileOrders from "./pages/ProfileOrders";
import ProfileInfo from "./pages/ProfileInfo";
import ChangePassword from "./pages/ChangePassword";
import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import FAQ from "./pages/FAQ";
import Returns from "./pages/Return";
import AddressForm from "./pages/AddressForm";
import AdminLogin from "./pages/AdminLogin";
import NotFound from "./pages/NotFound";
import AdminDashboard from "./pages/AdminDashboard";
import AdminCategories from "./pages/AdminCategories";
import AdminProducts from "./pages/AdminProducts";
import AdminProductVariants from "./pages/AdminProductVariants";
import { RootState } from "./store";
import AdminLayout from "./pages/AdminLayout";
import SizeGuide from "./pages/SizeGuide";
import CategoryForm from "./pages/CategoryForm";
import ProductForm from "./pages/ProductForm";
import CategoryProducts from "./pages/CategoryProducts";
import ScrollToTop from "./utils/ScrollToTop";
import ProductImages from "./pages/ProductImages";
import AdminUsers from "./pages/AdminUsers";
import CustomerUsers from "./pages/CustomerUsers";
import CategoryList from "./pages/CategoryList";
import ProductList from "./pages/ProductList";
import ProductDetail from "./pages/ProductDetails";
import OrderDetailsPage from "./pages/OrderDetailsPage";
import OrderTracking from "./pages/OrderTracking";
import AdminOrder from "./pages/AdminOrder";
import EmailVerification from "./pages/EmailVerification";

const App = () => {
  const themeMode = useSelector((state: RootState) => state.theme.mode);
  const theme = themeMode === "dark" ? darkTheme : lightTheme;

  const accessToken = useSelector((state: RootState) => state.auth.accessToken);
  const role = useSelector((state: RootState) => state.auth.role);

  const isAdmin = accessToken && role && role !== "customer";
  const isSuperAdmin = role === "super_admin";

  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <Header />
      <ScrollToTop /> {/* Scroll to top on route change */}
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/returns" element={<Returns />} />
        <Route path="/size-guide" element={<SizeGuide />} />
        <Route path="/categories" element={<CategoryList />} />
        <Route path="/product/:productId" element={<ProductDetail />} />
        <Route path="/products" element={<ProductList />} />
        <Route path="/tracking/:trackingNumber?" element={<OrderTracking />} />

        {/* Auth Routes */}
        <Route
          path="/login"
          element={accessToken ? <Navigate to="/" replace /> : <Login />}
        />
        <Route
          path="/register"
          element={accessToken ? <Navigate to="/" replace /> : <Register />}
        />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/verification-email" element={<EmailVerification />} />

        {/* Admin Login */}
        <Route
          path="/admin/login"
          element={
            isAdmin ? (
              <Navigate to="/admin/dashboard" replace />
            ) : (
              <AdminLogin />
            )
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            isAdmin ? <AdminLayout /> : <Navigate to="/admin/login" replace />
          }
        >
          <Route
            path="admin-users"
            element={
              isSuperAdmin ? (
                <AdminUsers />
              ) : (
                <Navigate to="/admin/dashboard" replace />
              )
            }
          />
          <Route path="customers" element={<CustomerUsers />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="categories/manage" element={<CategoryForm />} />
          <Route path="orders/" element={<AdminOrder />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="products/manage" element={<ProductForm />} />
          <Route path="products/:categoryId" element={<CategoryProducts />} />
          <Route
            path="products/images/:productId"
            element={<ProductImages />}
          />
          <Route
            path="products/variants/:productId"
            element={<AdminProductVariants />}
          />
        </Route>

        {/* User Profile Routes */}
        <Route
          path="/profile/*"
          element={accessToken ? <Profile /> : <Navigate to="/login" replace />}
        >
          <Route path="info" element={<ProfileInfo />} />
          <Route path="addresses" element={<ProfileAddresses />} />
          <Route path="cart" element={<ProfileCart />} />
          <Route path="wishlist" element={<ProfileWishlist />} />
          <Route path="orders" element={<ProfileOrders />} />
          <Route path="order/:id" element={<OrderDetailsPage />} />
          <Route path="change-password" element={<ChangePassword />} />
          <Route path="addresses/create" element={<AddressForm />} />
          <Route path="addresses/edit/:addressId" element={<AddressForm />} />
        </Route>

        {/* 404 Not Found */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </ThemeProvider>
  );
};

export default App;
