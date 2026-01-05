import React, { useEffect, useState, useMemo } from "react";
import api from "../../../api/axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// ✅ Ambil base URL dari env dan bangun uploads URL
const API_BASE_URL = import.meta.env.VITE_API_URL;
const UPLOADS_BASE_URL = API_BASE_URL?.replace(/\/api$/, '') + '/uploads' || 'http://localhost:5000/uploads';

// Helper: format tanggal ke "DD MMM YYYY"
const formatDate = (dateString) => {
  if (!dateString) return "-";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "-";
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(date);
  } catch {
    return "-";
  }
};

// Helper: format Rupiah
const formatRupiah = (value) => {
  if (!value && value !== 0) return "Rp0";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(value);
};

export default function StatusOrderPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get("/products/admin/orders");
      if (res.data?.success) {
        setOrders(res.data.data.orders || []);
      } else {
        alert("Gagal memuat data order.");
      }
    } catch (err) {
      console.error("Error load orders:", err);
      alert("Terjadi kesalahan saat memuat data order.");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (orderId, newStatus) => {
    try {
      await api.put(`/products/order/${orderId}/status`, {
        status: newStatus,
      });
      fetchOrders();
    } catch (err) {
      console.error("Gagal update status:", err);
      alert("Gagal memperbarui status order.");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "dikemas":
        return "bg-yellow-100 text-yellow-800";
      case "dikirim":
        return "bg-blue-100 text-blue-800";
      case "selesai":
        return "bg-green-100 text-green-800";
      case "belum dibayar":
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const filteredOrders = useMemo(() => {
    if (!searchTerm.trim()) return orders;
    const term = searchTerm.toLowerCase();
    return orders.filter((order) =>
      (order.customer_name || "").toLowerCase().includes(term)
    );
  }, [orders, searchTerm]);

  // 📄 Generate PDF — DIPERBAIKI
  const handleDownloadPDF = () => {
    if (filteredOrders.length === 0) {
      alert("Tidak ada data order untuk diunduh.");
      return;
    }

    const doc = new jsPDF("landscape", "mm", "a4");
    const pageWidth = doc.internal.pageSize.getWidth();

    // Judul
    const title = "Laporan Status Order";
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    const textWidth = doc.getTextWidth(title);
    const startX = (pageWidth - textWidth) / 2;
    doc.text(title, startX, 15);

    // Kolom
    const columns = [
      "No",
      "Nama User",
      "Tanggal",
      "Produk (Nama & Qty)",
      "Catatan",
      "Total Harga",
      "Status",
    ];

    // Data
    const rows = filteredOrders.map((order, idx) => {
      // Ambil maks 3 produk, tampilkan sebagai teks
      const productsText =
        order.items && order.items.length > 0
          ? order.items
              .slice(0, 3)
              .map((item) => `${item.product_name} (${item.quantity} pc)`)
              .join("\n") +
            (order.items.length > 3
              ? `\n+${order.items.length - 3} lainnya`
              : "")
          : "—";

      // Batasi catatan
      const note = order.notes
        ? order.notes.length > 60
          ? order.notes.substring(0, 60) + "…"
          : order.notes
        : "—";

      return [
        idx + 1,
        order.customer_name || "—",
        formatDate(order.created_at),
        productsText,
        note,
        formatRupiah(order.total_price),
        order.order_status || "—",
      ];
    });

    // Tabel
    autoTable(doc, {
      startY: 25,
      head: [columns],
      body: rows,
      theme: "grid",
      headStyles: {
        fillColor: [183, 162, 119], // 🔸 #B7A277 — sesuai preferensi Anda
        textColor: [255, 255, 255],
        fontSize: 10,
        fontStyle: "bold",
      },
      bodyStyles: {
        fontSize: 9,
        cellPadding: 3,
        valign: "top",
        lineColor: [220, 220, 220],
      },
      columnStyles: {
        0: { cellWidth: 12, halign: "center" }, // No
        1: { cellWidth: 30 }, // Nama
        2: { cellWidth: 22 }, // Tanggal
        3: { cellWidth: 45 }, // Produk
        4: { cellWidth: 40 }, // Catatan
        5: { cellWidth: 25, halign: "right" }, // Total
        6: { cellWidth: 22 }, // Status
      },
      styles: {
        overflow: "linebreak",
        font: "helvetica",
        fontSize: 9,
      },
      didDrawPage: (data) => {
        const footerText = `Dicetak: ${new Date().toLocaleDateString("id-ID")}`;
        doc.setFontSize(8);
        doc.setTextColor(100);
        doc.text(
          footerText,
          data.settings.margin.left,
          doc.internal.pageSize.height - 10
        );
      },
    });

    doc.save(`status_order_${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Status Order</h1>
        <button
          onClick={handleDownloadPDF}
          disabled={loading || filteredOrders.length === 0}
          className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition ${
            loading || filteredOrders.length === 0
              ? "bg-gray-300 text-gray-500 cursor-not-allowed"
              : "bg-red-600 text-white hover:bg-red-700"
          }`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          Unduh PDF
        </button>
      </div>

      {/* Pencarian */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Cari berdasarkan nama user..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full sm:w-80 px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-1 focus:ring-[#B7A277] focus:outline-none"
        />
      </div>

      {/* Tabel */}
      {loading ? (
        <div className="text-center py-10 text-gray-500">
          Memuat data order...
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white p-6 rounded-lg shadow text-center text-gray-600 border">
          Tidak ada order yang ditemukan.
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden border">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {[
                    "Nama User",
                    "Tanggal",
                    "Produk",
                    "Catatan",
                    "Total Harga",
                    "Status",
                    "Aksi",
                  ].map((header) => (
                    <th
                      key={header}
                      className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {o.customer_name || "-"}
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {formatDate(o.created_at)}
                    </td>
                    <td className="px-4 py-3 max-w-xs">
                      {o.items && o.items.length > 0 ? (
                        o.items.map((item, idx) => (
                          <div
                            key={idx}
                            className="flex items-start gap-2 mb-2"
                          >
                            {item.image ? (
                              <img
                                src={`${UPLOADS_BASE_URL}/products/${item.image}`} // ✅ FIX: TIDAK PAKAI LOCALHOST
                                alt={item.product_name}
                                className="w-10 h-10 object-cover rounded border"
                                onError={(e) =>
                                  (e.target.src = "/no-image.png")
                                }
                              />
                            ) : (
                              <div className="w-10 h-10 bg-gray-200 rounded flex items-center justify-center text-[8px]">
                                —
                              </div>
                            )}
                            <div>
                              <div className="text-xs font-medium">
                                {item.product_name}
                              </div>
                              <div className="text-xs text-gray-500">
                                {item.quantity} pcs
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <span className="text-gray-400">Tidak ada produk</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-900 max-w-xs break-words">
                      {o.notes || "-"}
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      Rp{Number(o.total_price).toLocaleString("id-ID")}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                          o.order_status
                        )}`}
                      >
                        {o.order_status || "Belum diketahui"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={o.order_status}
                        onChange={(e) => updateStatus(o.id, e.target.value)}
                        className="border border-gray-300 rounded px-2 py-1 text-xs focus:ring-1 focus:ring-[#B7A277] focus:outline-none"
                      >
                        <option value="belum dibayar">Belum dibayar</option>
                        <option value="dikemas">Dikemas</option>
                        <option value="dikirim">Dikirim</option>
                        <option value="selesai">Selesai</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}