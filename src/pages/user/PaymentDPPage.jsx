// src/pages/PaymentDPPage.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import api from "../../api/axios";

const PaymentDPPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [paymentData, setPaymentData] = useState({
    items: [], // dari localStorage (nama produk, qty)
    summary: null, // dari server (harga terbaru!)
    order_id: null, // dari server
  });
  const [orderItems, setOrderItems] = useState([]); // 🔥 Baru: ambil dari server
  const [paymentMethod, setPaymentMethod] = useState("Bank Mandiri");
  const [proofImage, setProofImage] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadPaymentData();
  }, []);

  const loadPaymentData = async () => {
    setLoading(true);
    try {
      const userId = localStorage.getItem("userId");
      if (!userId) {
        alert("Silakan login terlebih dahulu!");
        window.location.href = "/login";
        return;
      }

      // Ambil data dari localStorage
      const savedOrder = localStorage.getItem("currentOrder");
      if (!savedOrder) {
        throw new Error("Tidak ada pesanan yang ditemukan.");
      }

      const localData = JSON.parse(savedOrder);

      // Gunakan data dari localStorage (harga sudah dikunci)
      setPaymentData({
        items: localData.items,
        summary: localData.summary,
        order_id: null,
      });

      // Tetap ambil order_id dari server
      const serverRes = await api.get(`/products/cart-summary/${userId}`);
      if (serverRes.data.success) {
        setPaymentData((prev) => ({
          ...prev,
          order_id: serverRes.data.order_id,
        }));
        localStorage.setItem("currentOrderId", String(serverRes.data.order_id));
      }
    } catch (err) {
      console.error("Error loading payment ", err);
      alert("Terjadi kesalahan saat memuat data pesanan. Silakan coba lagi.");
      navigate("/cart");
    } finally {
      setLoading(false);
    }
  };

  // 🔥 Ambil detail item order dari server
  useEffect(() => {
    if (!paymentData.order_id) return;

    const fetchOrderItems = async () => {
      try {
        const res = await api.get(`/products/order/${paymentData.order_id}`);
        if (res.data.success) {
          setOrderItems(res.data.data.items || []);
        }
      } catch (err) {
        console.error("Gagal muat item order:", err);
      }
    };

    fetchOrderItems();
  }, [paymentData.order_id]);

  const calculateDP = () => {
    if (!paymentData.summary?.total) return 0;
    return Math.round(paymentData.summary.total * 0.5);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) setProofImage(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!proofImage) {
      alert("Bukti pembayaran wajib diunggah!");
      return;
    }

    setUploading(true);

    try {
      const dpAmount = calculateDP();

      const formData = new FormData();
      formData.append("order_id", paymentData.order_id);
      formData.append("payment_type", "dp1");
      formData.append("payment_method", paymentMethod);
      formData.append("amount", dpAmount);
      formData.append("proof_image", proofImage);

      const res = await api.post("/products/payment", formData, {
        headers: {
          user_id: localStorage.getItem("userId"),
        },
      });

      if (res.data.success) {
        localStorage.removeItem("currentOrder");
        localStorage.removeItem("currentOrderId");

        navigate("/payment-success", {
          state: {
            message: "Pembayaran DP berhasil dikirim!",
            buttonText: "Lihat Riwayat Pesanan",
          },
        });
      } else {
        alert(res.data.message || "Gagal mengirim pembayaran");
      }
    } catch (err) {
      console.error("Error submitting payment:", err);
      alert("Terjadi kesalahan saat mengirim bukti pembayaran");
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar activePage="payment" />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#B7A277]"></div>
            <p className="mt-4 text-gray-600">Memuat ringkasan pesanan...</p>
          </div>
        </main>
      </div>
    );
  }

  const dpAmount = calculateDP();

  // Hitung selisih harga
  const subtotalAtCart = paymentData.summary?.subtotal || 0;
  const totalAfterCalculation = paymentData.summary?.total || 0;
  const priceDifference = subtotalAtCart - totalAfterCalculation;

  return (
    <>
      <Navbar activePage="payment" />

      <div className="px-6 py-8 mt-4">
        <div className="max-w-7xl mx-auto">
          <div className="bg-[#E9E0D2] p-4 rounded-lg mb-6">
            <h1 className="text-xl sm:text-2xl font-bold text-[#5C4D33] mb-2">
              Pembayaran DP ke-1
            </h1>
            <p className="text-sm text-[#5C4D33]">
              Pembayaran DP sebesar 50% dari total harga bayar dilakukan
              maksimal 4x24 jam...
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
                {uploading ? "Mengirim..." : "Bayar"}
              </button>
            </div>

            {/* Ringkasan Pesanan */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-lg font-semibold mb-4">Ringkasan Pesanan</h2>
              <div className="space-y-4">
                {/* 🔥 Ganti dengan data dari server */}
                {orderItems.length > 0 ? (
                  orderItems.map((item, idx) => (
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
                        Rp{parseFloat(item.final_price_per_item).toLocaleString("id-ID")}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 italic">Memuat rincian produk...</p>
                )}
                <hr className="border-gray-300" />
                {/* Tampilkan Harga Saat Di Keranjang */}
                <div className="flex justify-between">
                  <span className="text-gray-700">Harga Saat Di Keranjang</span>
                  <span className="font-bold">
                    Rp{subtotalAtCart.toLocaleString("id-ID")}
                  </span>
                </div>
                {/* Tampilkan Perubahan Harga */}
                {priceDifference > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-700">Perubahan Harga</span>
                    <span className="font-bold text-red-600">
                      -Rp{priceDifference.toLocaleString("id-ID")}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-700">Diskon</span>
                  <span className="font-bold text-green-600">
                    -Rp
                    {(
                      parseFloat(paymentData.summary?.discount) || 0
                    ).toLocaleString("id-ID")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-700">Total Pembayaran</span>
                  <span className="font-bold">
                    Rp{totalAfterCalculation.toLocaleString("id-ID")}
                  </span>
                </div>
                <div className="flex justify-between pt-4 border-t border-gray-300">
                  <span className="text-xl font-bold">
                    Total Pembayaran DP 1
                  </span>
                  <span className="text-xl font-bold text-[#B7A277]">
                    Rp{dpAmount.toLocaleString("id-ID")}
                  </span>
                </div>
                <div className="pt-4 border-t border-gray-300">
                  <p className="text-sm text-gray-500">
                    Pengiriman dilakukan setelah DP ke-2 lunas dan maksimal
                    pengiriman 3 hari
                  </p>
                  {/* Notifikasi jika harga berubah */}
                  {priceDifference > 0 ? (
                    <p className="text-xs text-yellow-600 mt-1">
                      *Harga telah diperbarui oleh sistem. Silakan konfirmasi
                      sebelum membayar.
                    </p>
                  ) : null}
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

export default PaymentDPPage;