// src/pages/user/OrderStatusPage.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import api from "../../api/axios";
import html2pdf from "html2pdf.js";

const OrderStatusPage = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
    fetchAddresses();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const userId = localStorage.getItem("userId");
      if (!userId) {
        alert("Silakan login terlebih dahulu!");
        window.location.href = "/login";
        return;
      }

      const res = await api.get(`/products/user/${userId}/orders`);

      if (res.data.success) {
        setOrders(res.data.data.orders || []);
      }
    } catch (err) {
      console.error("Error fetching orders:", err);
      alert("Terjadi kesalahan saat memuat riwayat pesanan");
    } finally {
      setLoading(false);
    }
  };

  const fetchAddresses = async () => {
    const userId = localStorage.getItem("userId");
    if (!userId) return;

    try {
      const res = await api.get("/address/");
      if (res.data.success) {
        const addrMap = {};
        res.data.data.forEach((addr) => {
          addrMap[addr.user_id] = addr;
        });
        setAddresses(addrMap);
      }
    } catch (err) {
      console.error("Error fetching addresses:", err);
    }
  };

  // 🔽 Fungsi Download Invoice (Client-side PDF)

  const downloadInvoice = async (orderId) => {
    try {
      const res = await api.get(`/products/order/${orderId}/invoice`);
      if (!res.data.success) {
        alert("Gagal memuat invoice");
        return;
      }

      const invoiceData = res.data.data.invoice;

      // Buat elemen div untuk render invoice
      const invoiceElement = document.createElement("div");
      invoiceElement.style.padding = "20px";
      invoiceElement.style.fontFamily = "Arial, sans-serif";
      invoiceElement.style.maxWidth = "800px";
      invoiceElement.style.margin = "auto";

      const formatDate = (dateStr) => {
        if (!dateStr) return "-";
        try {
          return new Date(dateStr).toLocaleString("id-ID");
        } catch {
          return "-";
        }
      };

      invoiceElement.innerHTML = `
      <h2 style="text-align: center; margin-bottom: 20px;">INVOICE</h2>
      <div style="border: 1px solid #ccc; padding: 20px; border-radius: 8px;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 20px;">
          <div>
            <p><strong>No. Invoice:</strong> ${invoiceData.invoice_number}</p>
            <p><strong>Tanggal Order:</strong> ${formatDate(
              invoiceData.order_date
            )}</p>
            <p><strong>Status Pembayaran:</strong> ${
              invoiceData.payment_status
            }</p>
          </div>
          <div>
            <p><strong>Nama Customer:</strong> ${invoiceData.customer.name}</p>
            <p><strong>Email:</strong> ${invoiceData.customer.email}</p>
            <p><strong>Telepon:</strong> ${invoiceData.customer.phone}</p>
          </div>
        </div>

        <hr style="margin: 20px 0;" />

        <h3>Detail Pembayaran</h3>
        <p><strong>Metode:</strong> ${invoiceData.payment.method}</p>
        <p><strong>Jenis:</strong> ${invoiceData.payment.type}</p>
        <p><strong>Jumlah:</strong> Rp${parseFloat(
          invoiceData.payment.amount
        ).toLocaleString("id-ID")}</p>

        ${
          invoiceData.shipping.courier !== "-"
            ? `
          <hr style="margin: 20px 0;" />
          <h3>Pengiriman</h3>
          <p><strong>Kurir:</strong> ${invoiceData.shipping.courier}</p>
          <p><strong>No. Resi:</strong> ${
            invoiceData.shipping.tracking_number
          }</p>
          <p><strong>Ongkos Kirim:</strong> Rp${parseFloat(
            invoiceData.shipping.shipping_cost
          ).toLocaleString("id-ID")}</p>
        `
            : ""
        }

        <hr style="margin: 20px 0;" />

        <h3>Item Pesanan</h3>
        <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
          <thead>
            <tr style="background-color: #f4f4f4;">
              <th style="padding: 8px; text-align: left; border: 1px solid #ddd;">Produk</th>
              <th style="padding: 8px; text-align: left; border: 1px solid #ddd;">Qty</th>
              <th style="padding: 8px; text-align: right; border: 1px solid #ddd;">Harga</th>
              <th style="padding: 8px; text-align: right; border: 1px solid #ddd;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${invoiceData.items
              .map(
                (item) => `
              <tr>
                <td style="padding: 8px; border: 1px solid #ddd;">${
                  item.product_name
                }</td>
                <td style="padding: 8px; border: 1px solid #ddd;">${
                  item.quantity
                }</td>
                <td style="padding: 8px; text-align: right; border: 1px solid #ddd;">Rp${parseFloat(
                  item.final_price
                ).toLocaleString("id-ID")}</td>
                <td style="padding: 8px; text-align: right; border: 1px solid #ddd;">Rp${parseFloat(
                  item.total
                ).toLocaleString("id-ID")}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>

        <hr style="margin: 20px 0;" />

        <div style="display: flex; justify-content: flex-end; margin-top: 20px;">
          <div style="text-align: right;">
            <p><strong>Subtotal:</strong> Rp${parseFloat(
              invoiceData.summary.subtotal
            ).toLocaleString("id-ID")}</p>
            <p><strong>Diskon:</strong> Rp${parseFloat(
              invoiceData.summary.total_discount
            ).toLocaleString("id-ID")}</p>
            <p><strong>Total Item:</strong> Rp${parseFloat(
              invoiceData.summary.total_items
            ).toLocaleString("id-ID")}</p>
            ${
              invoiceData.summary.shipping_cost > 0
                ? `<p><strong>Ongkir:</strong> Rp${parseFloat(
                    invoiceData.summary.shipping_cost
                  ).toLocaleString("id-ID")}</p>`
                : ""
            }
            <p style="font-weight: bold; font-size: 1.1em;"><strong>Grand Total:</strong> Rp${parseFloat(
              invoiceData.summary.grand_total
            ).toLocaleString("id-ID")}</p>
          </div>
        </div>
      </div>
    `;

      document.body.appendChild(invoiceElement);

      const options = {
        margin: 10,
        filename: `invoice-${orderId}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      };

      await html2pdf().from(invoiceElement).set(options).save();

      document.body.removeChild(invoiceElement);
    } catch (err) {
      console.error("Error generating PDF:", err);
      alert("Gagal membuat invoice PDF. Silakan coba lagi.");
    }
  };

  const getStatusLabel = (order) => {
    const dp1 = order.payments?.find((p) => p.payment_type === "dp1");
    const dp2 = order.payments?.find((p) => p.payment_type === "dp2");

    if (!dp1) return "Menunggu DP 1";
    if (dp1.status_dp === "pending") return "Menunggu Konfirmasi DP 1";
    if (dp1.status_dp === "ditolak") return "DP 1 Ditolak";
    if (dp1.status_dp === "diterima" && !dp2) return "Menunggu Pelunasan";
    if (dp2?.status_pelunasan === "pending")
      return "Menunggu Konfirmasi Pelunasan";
    if (dp2?.status_pelunasan === "ditolak") return "Pelunasan Ditolak";
    if (dp2?.status_pelunasan === "diterima") return "Selesai";
    return "Menunggu DP";
  };

  const getStatusButton = (order) => {
    const dp1 = order.payments?.find((p) => p.payment_type === "dp1");
    const dp2 = order.payments?.find((p) => p.payment_type === "dp2");
    const userId = localStorage.getItem("userId");
    const hasAddress = addresses[userId];

    if (!dp1) {
      return (
        <button
          onClick={() => navigate(`/pembayaran-dp/${order.id}`)}
          className="px-4 py-2 bg-[#B7A277] text-white rounded-lg hover:bg-[#A9946A]"
        >
          Bayar DP 1
        </button>
      );
    }

    if (dp1.status_dp === "pending") {
      return (
        <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm">
          Menunggu Konfirmasi DP 1
        </span>
      );
    }

    if (dp1.status_dp === "ditolak") {
      return (
        <button
          onClick={() => navigate(`/pembayaran-dp/${order.id}`)}
          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
        >
          Upload Ulang DP 1
        </button>
      );
    }

    if (dp1.status_dp === "diterima" && !dp2) {
      return (
        <button
          onClick={() => navigate(`/pembayaran-pelunasan/${order.id}`)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Bayar Pelunasan (DP 2)
        </button>
      );
    }

    if (dp2 && dp2.status_pelunasan === "pending") {
      return (
        <span className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm">
          Menunggu Konfirmasi Pelunasan
        </span>
      );
    }

    if (dp2 && dp2.status_pelunasan === "ditolak") {
      return (
        <button
          onClick={() => navigate(`/pembayaran-pelunasan/${order.id}`)}
          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
        >
          Upload Ulang Pelunasan
        </button>
      );
    }

    if (dp2 && dp2.status_pelunasan === "diterima") {
      return (
        <div className="flex flex-wrap gap-2">
          <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
            Pembayaran Lunas ✔
          </span>
          <button
            onClick={() => navigate(`/konfirmasi-alamat/${order.id}`)}
            className="px-4 py-2 bg-[#B7A277] text-white rounded-lg hover:bg-[#A9946A] text-sm whitespace-nowrap"
          >
            Konfirmasi Alamat
          </button>
          <button
            onClick={() => downloadInvoice(order.id)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm whitespace-nowrap"
          >
            Download Invoice
          </button>
        </div>
      );
    }

    return null;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar activePage="order-status" />
        <main className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#B7A277]"></div>
            <p className="mt-4 text-gray-600">Memuat riwayat pesanan...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <>
      <Navbar activePage="order-status" />
      <div className="px-6 py-8 mt-4">
        <h1 className="text-2xl font-bold mb-6">Riwayat Pembayaran</h1>

        {orders.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">📦</div>
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">
              Belum Ada Pesanan
            </h2>
            <p className="text-gray-600 mb-6">
              Mulai belanja sekarang untuk melihat riwayat pesanan Anda.
            </p>
            <button
              onClick={() => navigate("/catalog")}
              className="px-6 py-3 bg-[#B7A277] text-white rounded-lg font-medium hover:bg-[#7A5D4C]"
            >
              Mulai Belanja
            </button>
          </div>
        ) : (
          orders.map((order) => (
            <div
              key={order.id}
              className="bg-white p-6 rounded-lg shadow-md mb-6"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="font-bold">Pesanan #{order.id}</h2>
                  <p className="text-gray-600">
                    {order.items?.length || 0} item • Total: Rp
                    {parseInt(order.total_price).toLocaleString("id-ID")}
                  </p>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-sm ${
                    getStatusLabel(order) === "Selesai"
                      ? "bg-green-100 text-green-800"
                      : getStatusLabel(order).includes("Pelunasan")
                      ? "bg-orange-100 text-orange-800"
                      : "bg-yellow-100 text-yellow-800"
                  }`}
                >
                  {getStatusLabel(order)}
                </span>
              </div>

              <div className="mt-4">{getStatusButton(order)}</div>
            </div>
          ))
        )}
      </div>
      <Footer />
    </>
  );
};

export default OrderStatusPage;
