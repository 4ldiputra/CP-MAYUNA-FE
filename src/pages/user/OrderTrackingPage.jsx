// src/pages/user/OrderTrackingPage.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import api from "../../api/axios";

export default function OrderTrackingPage() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      const userId = localStorage.getItem("userId");
      if (!userId) return navigate("/login");

      try {
        const res = await api.get(`/products/user/${userId}/orders`);
        if (res.data.success) {
          setOrders(res.data.data.orders || []);
        }
      } catch (err) {
        console.error("Gagal muat pesanan:", err);
        alert("Gagal memuat riwayat pesanan");
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p>Loading...</p>
      </div>
    );
  }

  const getStatusIndex = (status) => {
    const statuses = ["belum dibayar", "dikemas", "dikirim", "selesai"];
    return statuses.indexOf(status);
  };

  return (
    <>
      <Navbar activePage="order-tracking" />
      <div className="px-6 py-8 mt-4">
        <h1 className="text-2xl font-bold mb-6">Lacak Pesanan</h1>

        {orders.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-600">Belum ada pesanan.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const currentStatusIndex = getStatusIndex(order.status);
              const progressSteps = [
                { label: "Belum Bayar", key: "belum dibayar" },
                { label: "Dikemas", key: "dikemas" },
                { label: "Dikirim", key: "dikirim" },
                { label: "Selesai", key: "selesai" },
              ];

              return (
                <div key={order.id} className="bg-white p-6 rounded-lg shadow">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="font-bold">Pesanan #{order.id}</h2>
                    {/* Status Badge */}
                    <span className={`px-3 py-1 rounded-full text-sm ${
                      order.status === "belum dibayar" ? "bg-yellow-100 text-yellow-800" :
                      order.status === "dikemas" ? "bg-blue-100 text-blue-800" :
                      order.status === "dikirim" ? "bg-purple-100 text-purple-800" :
                      order.status === "selesai" ? "bg-green-100 text-green-800" :
                      "bg-gray-100 text-gray-800"
                    }`}>
                      {order.status || "pending"}
                    </span>
                  </div>

                  {/* Progress Bar Horizontal */}
                  <div className="mb-4">
                    <div className="flex justify-between items-center">
                      {progressSteps.map((step, idx) => {
                        const isActive = idx <= currentStatusIndex;
                        const isCurrent = idx === currentStatusIndex;
                        return (
                          <div key={step.key} className="flex flex-col items-center">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                isActive
                                  ? "bg-green-500 text-white"
                                  : "bg-gray-200 text-gray-500"
                              }`}
                            >
                              {isActive && <span className="text-xs">✓</span>}
                            </div>
                            <div className="mt-1 text-xs">{step.label}</div>
                          </div>
                        );
                      })}
                    </div>
                    {/* Garis Progress */}
                    <div className="flex justify-between mt-1">
                      {progressSteps.slice(0, -1).map((_, idx) => (
                        <div
                          key={idx}
                          className={`h-1 w-full mx-2 ${
                            idx < currentStatusIndex ? "bg-green-500" : "bg-gray-200"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Detail Singkat */}
                  <div className="text-sm text-gray-600">
                    <p><strong>Tanggal:</strong> {new Date(order.created_at).toLocaleDateString()}</p>
                    <p><strong>Total:</strong> Rp{order.total_price?.toLocaleString()}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <Footer />
    </>
  );
}