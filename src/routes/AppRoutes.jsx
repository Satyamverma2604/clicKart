import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Register from "../pages/auth/Register";
import Login from "../pages/auth/Login";
import Cart from "../pages/Cart";
import Checkout from "../pages/Checkout";
import Home from "../pages/Home";
import Product from "../pages/Product";
import ProductDetails from "../pages/ProductDetails";
import Profile from "../pages/Profile";
import MyAddresses from "../pages/MyAddresses";
import MyOrders from "../pages/MyOrders";
import ChangePassword from "../pages/ChangePassword";

// Admin components
import AdminRoute from "../admin/routes/AdminRoute";
import AdminLayout from "../admin/components/AdminLayout/AdminLayout";
import ScrollToTop from "../components/common/ScrollToTop";
import Dashboard from "../admin/pages/DashBoard/DashBoard";
import Products from "../admin/pages/Products/Products";
import Categories from "../admin/pages/Categories/Categories";
import Orders from "../admin/pages/Orders/Orders";
import Customers from "../admin/pages/Customers/Customers";
import Settings from "../admin/pages/Settings/Settings";

function AppRoutes() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        {/* Customer Routes */}

        <Route path="/" element={<Home />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route path="/products" element={<Product />} />

        <Route path="/products/:id" element={<ProductDetails />} />

        <Route path="/checkout" element={<Checkout />} />

        <Route path="/cart" element={<Cart />} />

        <Route path="/profile" element={<Profile />} />

        <Route path="/my-addresses" element={<MyAddresses />} />

        <Route path="/my-orders" element={<MyOrders />} />

        <Route path="/change-password" element={<ChangePassword />} />

        {/* Admin Protected Routes */}

        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />

            <Route path="dashboard" element={<Dashboard />} />

            <Route path="products" element={<Products />} />

            <Route path="categories" element={<Categories />} />

            <Route path="orders" element={<Orders />} />

            <Route path="customers" element={<Customers />} />

            <Route path="settings" element={<Settings />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
