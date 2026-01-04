// src/App.jsx
import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// USER PAGES
import AuthPage from "./pages/user/AuthPage";
import ProfilePage from "./pages/user/ProfilePage";
import CartPage from "./pages/user/CartPage";
import KatalogPage from "./pages/user/KatalogPage";
import PaymentDPPage from "./pages/user/PaymentDPPage"; // ✅ Tambahkan ini
import PaymentPelunasanPage from "./pages/user/PaymentPelunasanPage"; // ✅ Tambahkan ini
import OrderStatusPage from "./pages/user/OrderStatusPage";
import OrderTrackingPage from "./pages/user/OrderTrackingPage";
import ProductDetailPage from "./pages/user/ProductDetailPage";
import PaymentSuccessPage from "./pages/user/PaymentSuccessPage";


// ADMIN LAYOUT
import AdminLayout from "./pages/admin/layout/AdminLayout";
import AdminDashboard from "./pages/admin/dashboard/AdminDashboard";

// PRODUK MANAGEMENT
import ProductUserManagement from "./pages/admin/produk/ProductUserManagement";
import ProductMitraManagement from "./pages/admin/produk/ProductMitraManagement";

// PRODUK UPLOAD
import ProductUploadUserForm from "./pages/admin/produk/upload/ProductUploadUserForm";
import ProductUploadMitraForm from "./pages/admin/produk/upload/ProductUploadMitraForm";

// PRODUK EDIT
import EditProductUserForm from "./pages/admin/produk/edit/EditProductUserForm";
import EditProductMitraForm from "./pages/admin/produk/edit/EditProductMitraForm";

// MITRA
import DataMitraPage from "./pages/admin/mitra/DataMitraPage";
import AddMitraPage from "./pages/admin/mitra/AddMitraPage";
import EditMitraPage from "./pages/admin/mitra/EditMitraPage";

// USER
import DataUserPage from "./pages/admin/user/DataUserPage";
import AddUserPage from "./pages/admin/user/AddUserPage";
import EditUserPage from "./pages/admin/user/EditUserPage";

// KATEGORI
import DataKategoriPage from "./pages/admin/kategori/DataKategoriPage";
import AddKategoriPage from "./pages/admin/kategori/AddKategoriPage";
import EditKategoriPage from "./pages/admin/kategori/EditKategoriPage";
import AddSubKategoriPage from "./pages/admin/kategori/AddSubKategoriPage";
import EditSubKategoriPage from "./pages/admin/kategori/EditSubKategoriPage";

// TRANSAKSI
import PembayaranPage from "./pages/admin/transaksi/PembayaranAdminPage";
import StatusOrderPage from "./pages/admin/transaksi/StatusOrderPage";

// ARTIKEL
import ArtikelPage from "./pages/admin/artikel/ArtikelPage";
import UploadArtikelPage from "./pages/admin/artikel/UploadArtikelPage";

// SARAN
import SaranPage from "./pages/admin/saran/SaranPage";

import ShippingConfirmationPage from "./pages/user/ShippingConfirmationPage";

// =========================================================
// MAIN APP CONTENT
// =========================================================
const AppContent = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const checkLoginStatus = () => {
      const loggedIn = localStorage.getItem("isLoggedIn") === "true";
      const roleId = localStorage.getItem("role_id");

      setIsLoggedIn(loggedIn);
      setIsAdmin(roleId === "3");
    };

    checkLoginStatus();
    window.addEventListener("storage", checkLoginStatus);
    return () => window.removeEventListener("storage", checkLoginStatus);
  }, []);

  if (isLoggedIn === null) return <div>Loading...</div>;

  return (
    <Routes>
      {/* LOGIN / LANDING REDIRECT */}
      <Route
        path="/"
        element={
          isLoggedIn ? (
            isAdmin ? (
              <Navigate to="/admin/dashboard" replace />
            ) : (
              <Navigate to="/profile" replace />
            )
          ) : (
            <AuthPage />
          )
        }
      />
      {/* USER PAGES */}
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/catalog" element={<KatalogPage />} />
      <Route path="/pembayaran-dp" element={<PaymentDPPage />} />{" "}
      
      <Route path="/product/:id" element={<ProductDetailPage />} />
      {/* ✅ Tambahkan route DP */}
      <Route
        path="/pembayaran-pelunasan/:orderId"
        element={<PaymentPelunasanPage />}
      />
      <Route path="/riwayat-pesanan" element={<OrderStatusPage />} />{" "}
      {/* ✅ Gunakan path ini */}
      <Route
        path="/konfirmasi-alamat/:orderId"
        element={<ShippingConfirmationPage />}
      />
      {/* ✅ HALAMAN BARU: Lacak PESANAN (dikemas → dikirim) */}
      <Route path="/lacak-pesanan" element={<OrderTrackingPage />} />
      <Route path="/payment-success" element={<PaymentSuccessPage />} />
      {/* ============================================
            ADMIN ROUTES
        ============================================ */}
      <Route
        path="/admin"
        element={isAdmin ? <AdminLayout /> : <Navigate to="/profile" />}
      >
        {/* Dashboard */}
        <Route path="dashboard" element={<AdminDashboard />} />

        {/* PRODUK LIST */}
        <Route path="products/user" element={<ProductUserManagement />} />
        <Route path="products/mitra" element={<ProductMitraManagement />} />

        {/* PRODUK UPLOAD */}
        <Route
          path="products/upload-user"
          element={<ProductUploadUserForm />}
        />
        <Route
          path="products/upload-mitra"
          element={<ProductUploadMitraForm />}
        />

        {/* PRODUK EDIT */}
        <Route
          path="products/edit-user/:id"
          element={<EditProductUserForm />}
        />
        <Route
          path="products/edit-mitra/:id"
          element={<EditProductMitraForm />}
        />

        {/* DATA MITRA */}
        <Route path="data/mitra" element={<DataMitraPage />} />
        <Route path="data/mitra/add" element={<AddMitraPage />} />
        <Route path="data/mitra/edit/:id" element={<EditMitraPage />} />

        {/* DATA USER */}
        <Route path="data/user" element={<DataUserPage />} />
        <Route path="data/user/add" element={<AddUserPage />} />
        <Route path="data/user/edit/:id" element={<EditUserPage />} />

        {/* KATEGORI */}
        <Route path="data/categories" element={<DataKategoriPage />} />
        <Route path="data/categories/add" element={<AddKategoriPage />} />
        <Route path="data/categories/edit/:id" element={<EditKategoriPage />} />
        <Route
          path="data/categories/add-sub/:id"
          element={<AddSubKategoriPage />}
        />
        <Route
          path="data/categories/edit-sub/:id"
          element={<EditSubKategoriPage />}
        />

        {/* TRANSAKSI */}
        <Route path="transactions/payment" element={<PembayaranPage />} />
        <Route path="transactions/status" element={<StatusOrderPage />} />
       

        {/* ARTIKEL */}
        <Route path="articles" element={<ArtikelPage />} />
        <Route path="articles/upload" element={<UploadArtikelPage />} />

        {/* SARAN */}
        <Route path="suggestions" element={<SaranPage />} />
      </Route>
    </Routes>
  );
};

// =========================================================
// MAIN APP EXPORT
// =========================================================
export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
