import React, { useEffect, useState } from "react";
import api from "../../../api/axios";

export default function SaranPage() {
  const [suggestions, setSuggestions] = useState([]);
  const [filteredSuggestions, setFilteredSuggestions] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSuggestions();
  }, []);

  useEffect(() => {
    const term = searchTerm.toLowerCase().trim();
    const filtered = suggestions.filter(
      (item) =>
        item.id.toString().includes(term) ||
        (item.suggestion_text &&
          item.suggestion_text.toLowerCase().includes(term))
    );
    setFilteredSuggestions(filtered);
  }, [searchTerm, suggestions]);

  const fetchSuggestions = async () => {
    setLoading(true);
    try {
      const res = await api.get("/suggestions");
      const data = res.data.data || [];
      setSuggestions(data);
      setFilteredSuggestions(data);
    } catch (err) {
      console.error("Gagal mengambil data saran", err);
      alert("Gagal memuat data saran.");
    } finally {
      setLoading(false);
    }
  };

  // src/pages/admin/SaranPage.jsx

  const formatDate = (dateString) => {
    if (!dateString) return "-";

    // Coba parsing manual untuk format DD-MM-YYYY HH:MM
    const match = dateString.match(
      /^(\d{1,2})-(\d{1,2})-(\d{4})\s+(\d{1,2}):(\d{1,2})$/
    );
    if (match) {
      const [, day, month, year, hour, minute] = match;
      // Buat objek Date dari komponen yang sudah dipisahkan
      const date = new Date(year, month - 1, day, hour, minute); // Bulan dimulai dari 0
      if (!isNaN(date.getTime())) {
        const options = {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        };
        return date.toLocaleDateString("id-ID", options);
      }
    }

    // Jika parsing gagal, coba konversi langsung (untuk fallback)
    const date = new Date(dateString);
    if (!isNaN(date.getTime())) {
      const options = {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      };
      return date.toLocaleDateString("id-ID", options);
    }

    return "Tanggal tidak valid";
  };

  return (
    <div className="p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Saran Pengguna</h1>
        <div className="relative w-full sm:w-72">
          <input
            type="text"
            placeholder="Cari ID atau saran..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 pl-10 pr-4 border border-gray-300 rounded-lg focus:ring-1 focus:ring-[#C7B08A] focus:outline-none"
          />
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 absolute left-3 top-2.5 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </div>

      {/* Tabel */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-600">Memuat data...</div>
        ) : filteredSuggestions.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            Tidak ada saran yang sesuai pencarian.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-max text-sm text-gray-700">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">
                    ID
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">
                    Saran
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">
                    Tanggal
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredSuggestions.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-gray-800">
                      {item.id}
                    </td>
                    <td className="px-4 py-3 max-w-xs sm:max-w-md">
                      <div className="whitespace-pre-wrap break-words text-gray-800">
                        {item.suggestion_text || "-"}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {formatDate(item.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
