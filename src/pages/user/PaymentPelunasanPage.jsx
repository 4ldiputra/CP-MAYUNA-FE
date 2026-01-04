// src/pages/PaymentPelunasanPage.jsx

import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api/axios";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

const PaymentPelunasanPage = () => {
  const navigate = useNavigate();
  const { orderId } = useParams(); // Ambil orderId dari URL
  const [loading, setLoading] = useState(true);
  const [orderData, setOrderData] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("Bank Mandiri");
  const [proofImage, setProofImage] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadOrderDetail();
  }, []);

  // ---------------------------------------------------------
  // 🔥 STEP 1 — Ambil DETAIL ORDER dari backend (BUKAN CART)
  // ---------------------------------------------------------
  const loadOrderDetail = async () => {
    setLoading(true);
    try {
      if (!orderId) {
        alert("Order ID tidak ditemukan di URL.");
        navigate("/riwayat-pesanan"); // Arahkan ke riwayat jika tidak ada orderId
        return;
      }

      const res = await api.get(`/products/order/${orderId}`);

      if (res.data.success) {
        setOrderData(res.data.data);
      } else {
        alert(
          "Data pesanan tidak ditemukan. Silakan cek riwayat pesanan Anda."
        );
        navigate("/riwayat-pesanan");
      }
    } catch (err) {
      console.error("Error load order:", err);
      alert("Gagal memuat detail pesanan. Silakan coba lagi nanti.");
      navigate("/riwayat-pesanan");
    } finally {
      setLoading(false);
    }
  };

  // 🔥 Hitung jumlah pelunasan (DP2 = total_price / 2)
  const calculatePelunasan = () => {
    if (!orderData?.order?.total_price) return 0;
    return Math.round(orderData.order.total_price / 2);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) setProofImage(file);
  };

  // ---------------------------------------------------------
  // 🔥 STEP 2 — Submit DP2 PAYMENT
  // ---------------------------------------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!proofImage) {
      alert("Bukti pembayaran wajib diunggah!");
      return;
    }

    setUploading(true);

    try {
      const pelunasanAmount = calculatePelunasan();

      const formData = new FormData();
      formData.append("order_id", orderId); // 👈 INI PENTING!
      formData.append("payment_type", "dp2");
      formData.append("payment_method", paymentMethod);
      formData.append("amount", pelunasanAmount);
      formData.append("proof_image", proofImage);

      const res = await api.post("/products/payment", formData, {
        headers: { user_id: localStorage.getItem("userId") },
      });

      // Di dalam handleSubmit:
      if (res.data.success) {
        navigate("/payment-success", {
          state: {
            message: "Pembayaran pelunasan berhasil dikirim!",
            buttonText: "Lihat Riwayat Pesanan",
          },
        });
      } else {
        alert(res.data.message || "Gagal mengirim pembayaran");
      }
    } catch (err) {
      console.error("Error submit DP2:", err);
      alert("Terjadi kesalahan saat mengirim pembayaran");
    } finally {
      setUploading(false);
    }
  };

  // ---------------------------------------------------------
  // RENDER LOADING
  // ---------------------------------------------------------
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar activePage="payment" />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#B7A277]"></div>
            <p className="mt-4 text-gray-600">Memuat data pelunasan...</p>
          </div>
        </main>
      </div>
    );
  }

  if (!orderData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar activePage="payment" />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="text-center py-20">
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">
              Data pesanan tidak ditemukan
            </h2>
            <p className="text-gray-600 mb-6">
              Silakan cek riwayat pesanan Anda atau hubungi admin.
            </p>
            <button
              onClick={() => navigate("/riwayat-pesanan")}
              className="px-6 py-3 bg-[#B7A277] text-white rounded-lg"
            >
              Kembali ke Riwayat Pesanan
            </button>
          </div>
        </main>
      </div>
    );
  }

  const pelunasanAmount = calculatePelunasan();

  return (
    <>
      <Navbar activePage="payment" />

      <div className="px-6 py-8 mt-4">
        <div className="max-w-7xl mx-auto">
          {/* Header Pembayaran */}
          <div className="bg-[#E9E0D2] p-4 rounded-lg mb-6">
            <h1 className="text-xl sm:text-2xl font-bold text-[#5C4D33] mb-2">
              Pembayaran Pelunasan DP 2
            </h1>
            <p className="text-sm text-[#5C4D33]">
              Lakukan pembayaran pelunasan sebesar 50% dari total harga bayar.
              Pengiriman akan dilakukan maksimal 3 hari setelah DP ke-2 lunas.
            </p>
          </div>

          {/* Grid Konten */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Kolom Kiri: Informasi Pembayaran */}
            <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-lg font-semibold mb-4">
                Informasi Pembayaran
              </h2>

              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">
                  Metode Pembayaran
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B6E5A] focus:border-transparent"
                >
                  <option value="Bank Mandiri">Bank Mandiri</option>
                  <option value="BCA">BCA</option>
                  <option value="BNI">BNI</option>
                  <option value="BRI">BRI</option>
                </select>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">
                  Bukti Pembayaran*
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  {proofImage ? (
                    <div className="flex flex-col items-center">
                      <img
                        src={URL.createObjectURL(proofImage)}
                        alt="Preview"
                        className="max-w-full max-h-40 object-contain mb-2"
                      />
                      <p className="text-xs text-gray-500">{proofImage.name}</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                        className="w-10 h-10 text-gray-400 mb-2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L7.5 3m0 0L4.5 6.75M7.5 3h6M7.5 3v12"
                        />
                      </svg>
                      <p className="text-gray-500">Unggah bukti pembayaran</p>
                      <p className="text-xs text-gray-400">
                        JPG, PNG, atau PDF (maks 5MB)
                      </p>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleImageChange}
                    className="hidden"
                    id="proof-upload"
                  />
                  <label
                    htmlFor="proof-upload"
                    className="mt-2 inline-block px-4 py-2 bg-[#B7A277] text-white rounded-lg cursor-pointer hover:bg-[#A9946A] transition-colors"
                  >
                    Pilih File
                  </label>
                </div>
              </div>

              <button
                onClick={handleSubmit}
                disabled={uploading}
                className={`w-full py-3 rounded-lg font-medium transition ${
                  uploading
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-[#B7A277] text-white hover:bg-[#A9946A]"
                }`}
              >
                {uploading ? "Mengirim..." : "Bayar Pelunasan"}
              </button>
            </div>

            {/* Kolom Kanan: Ringkasan Pesanan */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-lg font-semibold mb-4">Ringkasan Pesanan</h2>
              <div className="space-y-4">
                {orderData.items.map((item, idx) => (
                  <div
                    key={item.product_id || idx}
                    className="flex justify-between"
                  >
                    <div>
                      <p className="font-medium">{item.product_name}</p>
                      <p className="text-sm text-gray-500">
                        {item.quantity} pcs
                      </p>
                    </div>
                    <p className="font-medium">
                      Rp
                      {parseFloat(item.final_price_per_item).toLocaleString(
                        "id-ID"
                      )}
                    </p>
                  </div>
                ))}
                <hr className="border-gray-300" />
                <div className="flex justify-between">
                  <span className="text-gray-700">Total Harga</span>
                  <span className="font-bold">
                    Rp{orderData.order.total_price.toLocaleString("id-ID")}
                  </span>
                </div>
                <div className="flex justify-between pt-4 border-t border-gray-300">
                  <span className="text-xl font-bold">
                    Total Pelunasan DP 2
                  </span>
                  <span className="text-xl font-bold text-[#B7A277]">
                    Rp{pelunasanAmount.toLocaleString("id-ID")}
                  </span>
                </div>
                <div className="pt-4 border-t border-gray-300">
                  <p className="text-sm text-gray-500">
                    Pengiriman dilakukan setelah DP ke-2 lunas dan maksimal
                    pengiriman 3 hari.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default PaymentPelunasanPage;
