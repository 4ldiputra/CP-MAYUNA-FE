// src/pages/PaymentSuccessPage.jsx
import React, { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

const PaymentSuccessPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { message = "Pembayaran berhasil dikirim!", buttonText = "Lihat Riwayat Pesanan" } = location.state || {};

  useEffect(() => {
    // Opsional: auto-redirect setelah 5 detik
    const timer = setTimeout(() => {
      navigate("/riwayat-pesanan");
    }, 5000);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
        <div className="bg-white max-w-md w-full rounded-xl shadow-lg p-8 text-center transform transition-all duration-700 ease-out scale-95 animate-fadeIn">
          {/* ✅ Icon Sukses */}
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-12 w-12 text-green-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          {/* 📝 Pesan */}
          <h1 className="text-2xl font-bold text-gray-800 mb-3">Berhasil!</h1>
          <p className="text-gray-600 mb-8">{message}</p>

          {/* 🕒 Penjelasan */}
          <p className="text-sm text-gray-500 mb-8">
            Kami akan segera memverifikasi pembayaran Anda. Silakan pantau status pesanan di riwayat.
          </p>

          {/* 🔘 Tombol */}
          <button
            onClick={() => navigate("/riwayat-pesanan")}
            className="w-full py-3 px-4 bg-[#B7A277] text-white rounded-lg font-medium hover:bg-[#A9946A] transition-colors shadow-md"
          >
            {buttonText}
          </button>
        </div>
      </div>
      <Footer />

      {/* Animasi Fade-In */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.6s ease-out forwards;
        }
      `}</style>
    </>
  );
};

export default PaymentSuccessPage;