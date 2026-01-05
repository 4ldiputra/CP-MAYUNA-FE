import React, { useEffect, useState } from "react";
import api from "../../../api/axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// ✅ FIX: Ambil base URL dari env
const API_BASE_URL = import.meta.env.VITE_API_URL;
const UPLOADS_BASE_URL = API_BASE_URL?.replace(/\/api$/, '') + '/uploads' || 'http://localhost:5000/uploads';

const formatDate = (dateString) => {
  if (!dateString) return "-";
  const date = new Date(dateString);
  const options = {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };
  return new Intl.DateTimeFormat("id-ID", options).format(date);
};

export default function PembayaranAdminPage() {
  const [payments, setPayments] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatusDP, setFilterStatusDP] = useState("all");
  const [filterStatusPelunasan, setFilterStatusPelunasan] = useState("all");

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const res = await api.get("/products/admin/payments");
      if (res.data?.success) {
        setPayments(res.data.data || []);
      } else {
        setPayments([]);
      }
    } catch (err) {
      console.error("Gagal memuat pembayaran:", err);
      alert("Gagal memuat data pembayaran.");
      setPayments([]);
    } finally {
      setLoading(false);
    }
  };

  const updateDP = async (id, status) => {
    try {
      setPayments((prev) =>
        prev.map((p) => (p.payment_id === id ? { ...p, status_dp: status } : p))
      );

      const res = await api.put(`/products/admin/payment/dp/${id}`, {
        status_dp: status,
      });

      if (!res.data?.success) {
        fetchPayments();
        alert(res.data?.message || "Gagal update status DP");
      }
    } catch (err) {
      console.error("Gagal update status DP:", err);
      fetchPayments();
      alert("Terjadi kesalahan saat mengupdate status DP");
    }
  };

  const updatePelunasan = async (id, status) => {
    try {
      setPayments((prev) =>
        prev.map((p) =>
          p.payment_id === id ? { ...p, status_pelunasan: status } : p
        )
      );

      const res = await api.put(`/products/admin/payment/pelunasan/${id}`, {
        status_pelunasan: status,
      });

      if (!res.data?.success) {
        fetchPayments();
        alert(res.data?.message || "Gagal update status pelunasan");
      }
    } catch (err) {
      console.error("Gagal update status pelunasan:", err);
      fetchPayments();
      alert("Terjadi kesalahan saat mengupdate status pelunasan");
    }
  };

  const handleDownloadPDF = () => {
    const data = filteredPayments;
    if (data.length === 0) {
      alert("Tidak ada data untuk diunduh.");
      return;
    }

    const doc = new jsPDF("landscape", "mm", "a4");

    // Header tabel PDF
    const headers = [
      "Nama User",
      "Tanggal",
      "Rincian Pembelian",
      "Total Harga",
      "Jenis Pembayaran",
      "Bukti",
      "Status",
      "Metode",
      "Alamat Pengiriman",
    ];

    const rows = data.map((p) => {
      const itemsText =
        p.items?.length > 0
          ? p.items
              .slice(0, 2)
              .map((item) => `${item.quantity}x ${item.product_name}`)
              .join(", ") + (p.items.length > 2 ? ", ..." : "")
          : "Tidak ada item";

      let bukti = "-";
      let status = "Belum ada";
      let jenis = p.payment_type === "dp1" ? "DP 1" : "Pelunasan";

      if (p.payment_type === "dp1") {
        bukti = p.bukti_dp ? "✅" : "-";
        status = p.status_dp || "Belum ada";
      } else if (p.payment_type === "dp2") {
        bukti = p.bukti_pelunasan ? "✅" : "-";
        status = p.status_pelunasan || "Belum ada";
      }

      const alamat = p.address
        ? `${p.address.name}, ${p.address.phone}\n${p.address.full_address}, ${p.address.city}, ${p.address.province} ${p.address.postal_code}`
        : "-";

      return [
        p.user_name || "-",
        formatDate(p.payment_date),
        itemsText,
        p.total_harga != null && p.total_harga !== ""
          ? `Rp${Number(p.total_harga).toLocaleString("id-ID")}`
          : "—",
        jenis,
        bukti,
        status,
        p.payment_method || "-",
        alamat,
      ];
    });

    doc.setFont("bold");
    doc.setFontSize(16);
    doc.text("Laporan Pembayaran", 14, 20);
    doc.setFont("normal");

    autoTable(doc, {
      head: [headers],
      body: rows,
      startY: 30,
      theme: "striped",
      styles: { fontSize: 8, cellPadding: 2, overflow: "linebreak" },
      headStyles: {
        fillColor: [183, 162, 119],
        textColor: [255, 255, 255],
      },
      columnStyles: {
        0: { cellWidth: 25 },
        1: { cellWidth: 25 },
        2: { cellWidth: 35 },
        3: { cellWidth: 25 },
        4: { cellWidth: 20 },
        5: { cellWidth: 15 },
        6: { cellWidth: 20 },
        7: { cellWidth: 20 },
        8: { cellWidth: 40 },
      },
    });

    doc.save(`Pembayaran_${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const filteredPayments = payments.filter((p) => {
    const matchesSearch =
      !searchTerm ||
      p.user_name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDP =
      filterStatusDP === "all" || p.status_dp === filterStatusDP;
    const matchesPelunasan =
      filterStatusPelunasan === "all" ||
      p.status_pelunasan === filterStatusPelunasan;
    return matchesSearch && matchesDP && matchesPelunasan;
  });

  // ✅ Helper: Bangun full URL dari path
  const getFullImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith("http")) return path;
    // Pastikan path dimulai dengan "/"
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    return `${UPLOADS_BASE_URL}${cleanPath}`;
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Pembayaran</h1>
        <button
          onClick={handleDownloadPDF}
          disabled={loading || filteredPayments.length === 0}
          className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition ${
            loading || filteredPayments.length === 0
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium mb-1">Cari Nama User</label>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Masukkan nama..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#B7A277]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Filter Status DP</label>
          <select
            value={filterStatusDP}
            onChange={(e) => setFilterStatusDP(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#B7A277]"
          >
            <option value="all">Semua</option>
            <option value="">Belum Ada</option>
            <option value="diterima">Diterima</option>
            <option value="ditolak">Ditolak</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Filter Status Pelunasan</label>
          <select
            value={filterStatusPelunasan}
            onChange={(e) => setFilterStatusPelunasan(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#B7A277]"
          >
            <option value="all">Semua</option>
            <option value="">Belum Ada</option>
            <option value="diterima">Diterima</option>
            <option value="ditolak">Ditolak</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-500">Memuat data pembayaran...</div>
      ) : filteredPayments.length === 0 ? (
        <div className="bg-white p-6 rounded-lg shadow text-center text-gray-600 border">
          Tidak ada pembayaran yang sesuai filter.
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden border">
          <div className="p-4">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama User</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rincian Pembelian</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Harga</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Jenis Pembayaran</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bukti</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Metode</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Alamat Pengiriman</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredPayments.map((p) => (
                  <tr key={p.payment_id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{p.user_name || "-"}</td>
                    <td className="px-4 py-3 text-gray-700">{formatDate(p.payment_date)}</td>
                    <td className="px-4 py-3 max-w-xs">
                      {p.items && p.items.length > 0 ? (
                        <div className="space-y-1">
                          {p.items.slice(0, 3).map((item, idx) => (
                            <div key={idx} className="text-xs leading-tight">
                              <span className="font-medium">{item.quantity}x</span>{" "}
                              {item.product_name}
                            </div>
                          ))}
                          {p.items.length > 3 && (
                            <div className="text-xs text-gray-500">
                              +{p.items.length - 3} item lainnya
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-500 italic">Tidak ada item</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {p.total_harga != null && p.total_harga !== ""
                        ? `Rp${Number(p.total_harga).toLocaleString("id-ID")}`
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                          p.payment_type === "dp1"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-green-100 text-green-800"
                        }`}
                      >
                        {p.payment_type === "dp1" ? "DP 1" : "Pelunasan"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {p.payment_type === "dp1" && p.bukti_dp ? (
                        <img
                          src={getFullImageUrl(p.bukti_dp)} // ✅ FIX
                          alt="Bukti DP"
                          className="w-12 h-12 object-cover rounded cursor-pointer border"
                          crossOrigin="anonymous"
                          onClick={() => setSelectedImage(getFullImageUrl(p.bukti_dp))}
                        />
                      ) : p.payment_type === "dp2" && p.bukti_pelunasan ? (
                        <img
                          src={getFullImageUrl(p.bukti_pelunasan)} // ✅ FIX
                          alt="Bukti Pelunasan"
                          className="w-12 h-12 object-cover rounded cursor-pointer border"
                          crossOrigin="anonymous"
                          onClick={() => setSelectedImage(getFullImageUrl(p.bukti_pelunasan))}
                        />
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {p.payment_type === "dp1" ? (
                        <select
                          value={p.status_dp || ""}
                          onChange={(e) => updateDP(p.payment_id, e.target.value)}
                          style={{
                            backgroundColor: p.status_dp === "diterima" ? "#dcfce7" : p.status_dp === "ditolak" ? "#fee2e2" : "#f3f4f6",
                            color: p.status_dp === "diterima" ? "#166534" : p.status_dp === "ditolak" ? "#991b1b" : "#1f2937",
                          }}
                          className="border border-gray-300 rounded px-3 py-1.5 text-xs font-medium focus:ring-2 focus:ring-[#C7B08A] focus:outline-none"
                        >
                          <option value="">Belum ada</option>
                          <option value="diterima">Diterima</option>
                          <option value="ditolak">Ditolak</option>
                        </select>
                      ) : (
                        <select
                          value={p.status_pelunasan || ""}
                          onChange={(e) => updatePelunasan(p.payment_id, e.target.value)}
                          style={{
                            backgroundColor: p.status_pelunasan === "diterima" ? "#dcfce7" : p.status_pelunasan === "ditolak" ? "#fee2e2" : "#f3f4f6",
                            color: p.status_pelunasan === "diterima" ? "#166534" : p.status_pelunasan === "ditolak" ? "#991b1b" : "#1f2937",
                          }}
                          className="border border-gray-300 rounded px-3 py-1.5 text-xs font-medium focus:ring-2 focus:ring-[#C7B08A] focus:outline-none"
                        >
                          <option value="">Belum ada</option>
                          <option value="diterima">Diterima</option>
                          <option value="ditolak">Ditolak</option>
                        </select>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-900">{p.payment_method || "-"}</td>
                    <td className="px-4 py-3 text-xs max-w-xs">
                      {p.address ? (
                        <div className="space-y-1">
                          <div><strong>{p.address.name}</strong></div>
                          <div>{p.address.phone}</div>
                          <div>{p.address.full_address}</div>
                          <div>{p.address.city}, {p.address.province} {p.address.postal_code}</div>
                        </div>
                      ) : (
                        <span className="text-gray-500 italic">Belum dikonfirmasi</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <img
            src={selectedImage}
            alt="Bukti Pembayaran"
            className="max-w-[90%] max-h-[90%] rounded-lg shadow-2xl object-contain"
          />
        </div>
      )}
    </div>
  );
}