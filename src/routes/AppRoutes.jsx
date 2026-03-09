import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Login from "../pages/login";
import Home from "../pages/Home";
import Register from "../pages/register";
import Agreement from "../pages/Agreement";
import AdminOtp from "../pages/adminOtp";
import Profile from "../pages/Profile";
import Verification from "../admin_pages/verification";
import ForgotPassword from "../pages/ForgotPassword";
import ResetPassword from "../pages/ResetPassword";
import useAuthStore from "../store/authStore";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import MyRentals from "../pages/MyRentals";
import ProfilePage from "../pages/ProfilePage";
import Products from "../pages/Products";
import VerifyMfaLogin from "../pages/VerifyMfaLogin";
import SetupMFA from "../pages/SetupMFA";
import PublicRoute from "../components/PublicRoute";
import Payment from "../pages/Payment";
import ProductDetail from "../pages/ProductDetails";
import Bookings from "../pages/Bookings";
import OwnerBankDetailsPage from "../pages/BankDetails";
import AdminSettlementPage from "../admin_pages/AdminSettlementPage";
import AdminLayout from "../components/AdminLayout"; // Make sure path is correct
import ChatPage from "../pages/ChatPage";
import ChatList from "../pages/ChatList";

const AppRoutes = () => {
  const { isAuthenticated } = useAuthStore();
  const location = useLocation();

  // Routes where the STANDARD user sidebar should NOT appear
  const hideSidebarRoutes = [
    "/", "/products", "/admin-verify-otp", "/agreement",
    "/login", "/register", "/forgot-password", "/reset-password",
    "/verify-mfa-login", "/profile"
  ];

  // Logic for the STANDARD user sidebar
  const isInternalAdminRoute = location.pathname.startsWith("/admin") || location.pathname === "/settlement";
  const shouldShowUserSidebar = isAuthenticated && !hideSidebarRoutes.includes(location.pathname) && !isInternalAdminRoute;

  return (
    <Routes>
      {/* Auth Routes */}
      <Route path="/login" element={isAuthenticated ? <Navigate to="/" /> : <PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Admin Specific Routes wrapped in AdminLayout */}
      <Route path="/admin/verification" element={<AdminLayout><Verification /></AdminLayout>} />
      <Route path="/admin/settlement" element={<AdminLayout><AdminSettlementPage /></AdminLayout>} />

      {/* Main Application Shell (Navbar + Content + User Sidebar) */}
      <Route
        path="/*"
        element={
          <div style={{ display: "flex", minHeight: "100vh" }}>
            {shouldShowUserSidebar && <Sidebar />}

            <div style={{ flex: 1 }}>
              <Navbar />
              <main style={{ padding: isAuthenticated ? "20px" : "0" }}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/my-rentals" element={<MyRentals />} />
                  <Route path="/agreement" element={<Agreement />} />
                  <Route path="/admin-verify-otp" element={<AdminOtp />} />
                  <Route path="/bankdetails" element={<OwnerBankDetailsPage />} />
                  <Route path="/profilepage" element={<ProfilePage />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/product/:id" element={<ProductDetail />} />
                  <Route path="/payment" element={<Payment/>} />
                  <Route path="/setupmfa" element={<SetupMFA />} />
                  <Route path="/Bookings" element={<Bookings/>} />
                  <Route path="/chat/:conversationId" element={<ChatPage />} />
                  <Route path="/messages" element={<ChatList />} />
                </Routes>
              </main>
            </div>
          </div>
        }
      />
    </Routes>
  );
};

export default AppRoutes;
