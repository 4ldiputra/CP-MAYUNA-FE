// src/pages/admin/AdminSidebar.jsx
import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";

const AdminSidebar = () => {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;
  const isParentActive = (paths) =>
    paths.some((p) => location.pathname.includes(p));

  const [openMenu, setOpenMenu] = useState({
    produk: true,
    data: true,
    transaksi: true,
    artikel: true, // FIX
  });

  const toggleMenu = (key) =>
    setOpenMenu((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="w-64 bg-[#B7A277] min-h-screen p-6 flex flex-col">
      {/* Logo */}
      <div className="mb-10">
        <img src="/logo.png" alt="Mayuna Logo" className="h-14" />
      </div>

      <nav className="space-y-4 flex-grow">
        {/* ================= DASHBOARD ================= */}
        <Link
          to="/admin/dashboard"
          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
            isActive("/admin/dashboard")
              ? "bg-white text-[#333]"
              : "text-white hover:bg-white/20"
          }`}
        >
          <span className="material-icons"></span>
          Dashboard
        </Link>

        {/* ================= PRODUK ================= */}
        <div>
          <button
            className="flex items-center justify-between w-full px-4 py-3 text-white"
            onClick={() => toggleMenu("produk")}
          >
            <span className="font-medium">Produk</span>
            <span>{openMenu.produk ? "▾" : "▸"}</span>
          </button>

          {openMenu.produk && (
            <div className="pl-6 space-y-1">
              <Link
                to="/admin/products/mitra"
                className={`block px-4 py-2 rounded ${
                  isActive("/admin/products/mitra")
                    ? "bg-white text-[#333]"
                    : "text-white hover:bg-white/20"
                }`}
              >
                Produk Mitra
              </Link>

              <Link
                to="/admin/products/user"
                className={`block px-4 py-2 rounded ${
                  isActive("/admin/products/user")
                    ? "bg-white text-[#333]"
                    : "text-white hover:bg-white/20"
                }`}
              >
                Produk User
              </Link>
            </div>
          )}
        </div>

        {/* ================= DATA ================= */}
        <div>
          <button
            className="flex items-center justify-between w-full px-4 py-3 text-white"
            onClick={() => toggleMenu("data")}
          >
            <span className="font-medium">Data</span>
            <span>{openMenu.data ? "▾" : "▸"}</span>
          </button>

          {openMenu.data && (
            <div className="pl-6 space-y-1">
              <Link
                to="/admin/data/mitra"
                className={`block px-4 py-2 rounded ${
                  isActive("/admin/data/mitra")
                    ? "bg-white text-[#333]"
                    : "text-white hover:bg-white/20"
                }`}
              >
                Data Mitra
              </Link>

              <Link
                to="/admin/data/user"
                className={`block px-4 py-2 rounded ${
                  isActive("/admin/data/user")
                    ? "bg-white text-[#333]"
                    : "text-white hover:bg-white/20"
                }`}
              >
                Data User
              </Link>

              <Link
                to="/admin/data/categories"
                className={`block px-4 py-2 rounded ${
                  isActive("/admin/data/categories")
                    ? "bg-white text-[#333]"
                    : "text-white hover:bg-white/20"
                }`}
              >
                Data Kategori
              </Link>
            </div>
          )}
        </div>

        {/* ================= TRANSAKSI ================= */}
        <div>
          <button
            className="flex items-center justify-between w-full px-4 py-3 text-white"
            onClick={() => toggleMenu("transaksi")}
          >
            <span className="font-medium">Transaksi</span>
            <span>{openMenu.transaksi ? "▾" : "▸"}</span>
          </button>

          {openMenu.transaksi && (
            <div className="pl-6 space-y-1">
              <Link
                to="/admin/transactions/payment"
                className={`block px-4 py-2 rounded ${
                  isActive("/admin/transactions/payment")
                    ? "bg-white text-[#333]"
                    : "text-white hover:bg-white/20"
                }`}
              >
                Pembayaran
              </Link>

              <Link
                to="/admin/transactions/status"
                className={`block px-4 py-2 rounded ${
                  isActive("/admin/transactions/status")
                    ? "bg-white text-[#333]"
                    : "text-white hover:bg-white/20"
                }`}
              >
                Status Order
              </Link>
            </div>
          )}
        </div>

        {/* ================= ARTIKEL ================= */}
        <div>
          <button
            className="flex items-center justify-between w-full px-4 py-3 text-white"
            onClick={() => toggleMenu("artikel")}
          >
            <span className="font-medium">Artikel</span>
            <span>{openMenu.artikel ? "▾" : "▸"}</span>
          </button>

          {openMenu.artikel && (
            <div className="pl-6 space-y-1">
              <Link
                to="/admin/articles"
                className={`block px-4 py-2 rounded ${
                  isActive("/admin/articles")
                    ? "bg-white text-[#333]"
                    : "text-white hover:bg-white/20"
                }`}
              >
                List Artikel
              </Link>

              {/* <Link
                to="/admin/articles/upload"
                className={`block px-4 py-2 rounded ${
                  isActive("/admin/articles/upload")
                    ? "bg-white text-[#333]"
                    : "text-white hover:bg-white/20"
                }`}
              >
                Upload Artikel
              </Link> */}
            </div>
          )}
        </div>

        {/* ================= SARAN ================= */}
        <Link
          to="/admin/suggestions"
          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
            isActive("/admin/suggestions")
              ? "bg-white text-[#333]"
              : "text-white hover:bg-white/20"
          }`}
        >
          💬 Saran
        </Link>
      </nav>

      {/* ================= LOGOUT ================= */}
      <button
        onClick={() => {
          localStorage.removeItem("isLoggedIn");
          localStorage.removeItem("isAdmin");
          localStorage.removeItem("role_id");
          window.location.href = "/";
        }}
        className="mt-auto flex items-center gap-3 px-4 py-3 rounded-lg text-white hover:bg-white/20 transition"
      >
        ⎋ Logout
      </button>
    </div>
  );
};

export default AdminSidebar;
