// src/pages/admin/dashboard/AdminDashboard.jsx
import React, { useEffect, useState } from "react";
import api from "../../../api/axios";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";

// Daftarkan elemen Chart.js
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

export default function AdminDashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {
    try {
      const res = await api.get("/products/dashboard/summary");
      setSummary(res.data.data);
    } catch (err) {
      console.error("Gagal mengambil dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-6 text-lg">Memuat dashboard...</div>;
  }

  // ==========================
  // DATA UNTUK GRAFIK
  // ==========================

  // 📊 Donut: User vs Mitra
  const userMitraData = {
    labels: ["User", "Mitra"],
    datasets: [
      {
        data: [summary.total_user.user, summary.total_user.mitra],
        backgroundColor: ["#3B82F6", "#10B981"], // biru & hijau sesuai screenshot
        borderWidth: 0,
      },
    ],
  };

  const userMitraOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          padding: 15,
          usePointStyle: true,
          font: { size: 12 },
        },
      },
    },
    cutout: "60%", // membuat donut lebih tipis
  };

  // 📈 Bar: Pendapatan per Status
  const pendapatanData = {
    labels: summary.breakdown_pendapatan.map((item) => item.status),
    datasets: [
      {
        label: "Pendapatan (Rp)",
        data: summary.breakdown_pendapatan.map((item) => item.pendapatan),
        backgroundColor: [
          "#EF4444", // pending → merah
          "#F59E0B", // dp → oranye
          "#10B981", // lunas → hijau
          "#8B5CF6", // dikemas → ungu
          "#EC4899", // dikirim → pink
        ],
        borderRadius: 6,
      },
    ],
  };

  const pendapatanOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) =>
            "Rp " + context.raw.toLocaleString("id-ID"),
        },
      },
    },
    scales: {
      y: {
        ticks: {
          callback: (value) => "Rp " + value.toLocaleString("id-ID"),
        },
        beginAtZero: true,
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
  };

  return (
    <div className="p-6">
      {/* TITLE */}
      <h1 className="text-3xl font-bold mb-2">Dashboard Admin</h1>
      <p className="text-gray-600 mb-6">
        Kelola platform Mayuna dengan mudah melalui dashboard ini.
      </p>

      {/* CARDS - DIBUAT SEPERTI SCREENSHOT */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {/* TOTAL PRODUCT */}
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-green-500">
          <h3 className="text-xs font-medium text-gray-500 mb-1">TOTAL PRODUCT</h3>
          <p className="text-2xl font-bold">{summary.total_product}</p>
          <p className="text-xs text-gray-500">Produk aktif</p>
        </div>

        {/* TOTAL USER */}
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-blue-500">
          <h3 className="text-xs font-medium text-gray-500 mb-1">TOTAL USER</h3>
          <p className="text-2xl font-bold">{summary.total_user.total}</p>
          <p className="text-xs text-gray-500">
            {summary.total_user.user} User • {summary.total_user.mitra} Mitra
          </p>
        </div>

        {/* TOTAL ORDER */}
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-orange-500">
          <h3 className="text-xs font-medium text-gray-500 mb-1">TOTAL ORDER</h3>
          <p className="text-2xl font-bold">{summary.total_order}</p>
          <p className="text-xs text-gray-500">Semua pesanan</p>
        </div>

        {/* TOTAL PENDAPATAN */}
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-purple-500">
          <h3 className="text-xs font-medium text-gray-500 mb-1">TOTAL PENDAPATAN</h3>
          <p className="text-2xl font-bold">
            Rp {summary.total_pendapatan.toLocaleString("id-ID")}
          </p>
          <p className="text-xs text-gray-500">Pendapatan keseluruhan</p>
        </div>
      </div>

      {/* GRAPHS - LAYOUT GRID 2 Kolom */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* 📊 Komposisi Pengguna (Donut) */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Komposisi Pengguna</h2>
          <div className="h-72 flex items-center justify-center">
            <div className="w-full max-w-md">
              <Doughnut data={userMitraData} options={userMitraOptions} />
            </div>
          </div>
        </div>

        {/* 📈 Pendapatan per Status Order (Bar) */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Pendapatan per Status Order</h2>
          <div className="h-72 flex items-center justify-center">
            <div className="w-full max-w-md">
              <Bar data={pendapatanData} options={pendapatanOptions} />
            </div>
          </div>
        </div>
      </div>

      {/* TABLE - RINCIAN PENDAPATAN */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Rincian Pendapatan</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left border-collapse">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-sm font-medium text-gray-700 uppercase tracking-wider">
                  Status Order
                </th>
                <th className="px-4 py-3 text-sm font-medium text-gray-700 uppercase tracking-wider">
                  Total Pendapatan
                </th>
                <th className="px-4 py-3 text-sm font-medium text-gray-700 uppercase tracking-wider">
                  Jumlah Order
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {summary.breakdown_pendapatan.map((row, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="px-4 py-3 capitalize">{row.status}</td>
                  <td className="px-4 py-3">
                    Rp {row.pendapatan.toLocaleString("id-ID")}
                  </td>
                  <td className="px-4 py-3">{row.jumlah_order}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}