import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { RootLayout } from '../layouts/RootLayout';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { ProtectedRoute } from '../layouts/ProtectedRoute';
import { UserRole } from '../types';

// Public Pages
import { HomePage } from '../pages/HomePage';
import { AboutPage } from '../pages/AboutPage';
import { UnitsPage } from '../pages/UnitsPage';
import { UnitStorefrontPage } from '../pages/UnitStorefrontPage';
import { ProductsPage } from '../pages/ProductsPage';
import { ProductDetailPage } from '../pages/ProductDetailPage';
import { CustomOrderPage } from '../pages/CustomOrderPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { OrderTrackingPage } from '../pages/OrderTrackingPage';
import { ContactPage } from '../pages/ContactPage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { PrivacyPolicyPage } from '../pages/PrivacyPolicyPage';
import { TermsPage } from '../pages/TermsPage';

// Customer Pages
import { CustomerDashboardOverview } from '../pages/customer/CustomerDashboardOverview';
import { CustomerOrdersPage } from '../pages/customer/CustomerOrdersPage';
import { CustomerOrderDetailPage } from '../pages/customer/CustomerOrderDetailPage';
import { CustomerCustomRequestsPage } from '../pages/customer/CustomerCustomRequestsPage';
import { CustomerQuotationsPage } from '../pages/customer/CustomerQuotationsPage';
import { CustomerAppointmentsPage } from '../pages/customer/CustomerAppointmentsPage';
import { CustomerSupportPage } from '../pages/customer/CustomerSupportPage';

// Admin Pages
import { AdminDashboardOverview } from '../pages/admin/AdminDashboardOverview';
import { AdminUnitsPage } from '../pages/admin/AdminUnitsPage';
import { AdminProductsPage } from '../pages/admin/AdminProductsPage';
import { AdminOrdersPage } from '../pages/admin/AdminOrdersPage';
import { AdminCustomRequestsPage } from '../pages/admin/AdminCustomRequestsPage';
import { AdminQuotationsPage } from '../pages/admin/AdminQuotationsPage';
import { AdminFinancePage } from '../pages/admin/AdminFinancePage';
import { AdminStaffPage } from '../pages/admin/AdminStaffPage';
import { AdminSupportPage } from '../pages/admin/AdminSupportPage';

const STAFF_ROLES: UserRole[] = [
  UserRole.SUPER_ADMIN,
  UserRole.CENTER_ADMIN,
  UserRole.UNIT_MANAGER,
  UserRole.SALES_MANAGER,
  UserRole.FINANCE_OFFICER,
  UserRole.PRODUCTION_STAFF,
  UserRole.CUSTOMER_SUPPORT,
];

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Pages */}
      <Route element={<RootLayout />}>
        <Route index element={<HomePage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="units" element={<UnitsPage />} />
        <Route path="units/:slug" element={<UnitStorefrontPage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="products/:slug" element={<ProductDetailPage />} />
        <Route path="custom-orders" element={<CustomOrderPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="track-order" element={<OrderTrackingPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="terms" element={<TermsPage />} />
      </Route>

      {/* Customer Dashboard Portal */}
      <Route
        path="customer"
        element={
          <ProtectedRoute>
            <DashboardLayout type="customer" />
          </ProtectedRoute>
        }
      >
        <Route index element={<CustomerDashboardOverview />} />
        <Route path="orders" element={<CustomerOrdersPage />} />
        <Route path="orders/:id" element={<CustomerOrderDetailPage />} />
        <Route path="custom-requests" element={<CustomerCustomRequestsPage />} />
        <Route path="quotations" element={<CustomerQuotationsPage />} />
        <Route path="appointments" element={<CustomerAppointmentsPage />} />
        <Route path="support" element={<CustomerSupportPage />} />
      </Route>

      {/* Admin / Staff Operations Portal */}
      <Route
        path="admin"
        element={
          <ProtectedRoute allowedRoles={STAFF_ROLES}>
            <DashboardLayout type="admin" />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboardOverview />} />
        <Route path="units" element={<AdminUnitsPage />} />
        <Route path="products" element={<AdminProductsPage />} />
        <Route path="orders" element={<AdminOrdersPage />} />
        <Route path="custom-requests" element={<AdminCustomRequestsPage />} />
        <Route path="quotations" element={<AdminQuotationsPage />} />
        <Route path="finance" element={<AdminFinancePage />} />
        <Route path="staff" element={<AdminStaffPage />} />
        <Route path="support" element={<AdminSupportPage />} />
      </Route>

      {/* Catch-all fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

