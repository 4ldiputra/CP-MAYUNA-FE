import React, { useEffect, useState } from "react";
import api from "../../../api/axios";
import { Link } from "react-router-dom";

export default function ArtikelPage() {
  const [articles, setArticles] = useState([]);

  // ✅ FIX: Ambil base URL dari env, buat uploads URL
  const API_BASE_URL = import.meta.env.VITE_API_URL;
  const UPLOADS_BASE_URL = API_BASE_URL?.replace(/\/api$/, '') + '/uploads' || 'http://localhost:5000/uploads';

  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    try {
      const res = await api.get("/articles");
      setArticles(res.data.data);
    } catch (err) {
      console.error("Gagal mengambil artikel", err);
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === "active" ? "inactive" : "active";
    try {
      await api.put(`/articles/${id}/status`, { status: newStatus });
      fetchArticles();
    } catch (err) {
      console.error("Gagal update status", err);
    }
  };

  const deleteArtikel = async (id) => {
    if (!window.confirm("Hapus artikel ini?")) return;
    try {
      await api.delete(`/articles/${id}`);
      fetchArticles();
    } catch (err) {
      console.error("Gagal hapus artikel", err);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Artikel</h1>
        <Link
          to="/admin/articles/upload"
          className="px-4 py-2 rounded bg-[#C7B08A] text-white font-medium hover:bg-[#b49b75] transition"
        >
          + Upload Artikel
        </Link>
      </div>

      {articles.length === 0 ? (
        <div className="bg-white p-6 rounded-lg shadow text-center text-gray-600">
          Belum ada artikel yang diupload.
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full text-sm text-left text-gray-700">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 font-medium text-gray-600">Gambar</th>
                <th className="px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 font-medium text-gray-600">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {articles.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  {/* Gambar — SUDAH FIX! TIDAK PAKAI LOCALHOST */}
                  <td className="px-4 py-4">
                    {item.image_url ? (
                      <img
                        src={`${UPLOADS_BASE_URL}/articles/${item.image_url}`}
                        onError={(e) => (e.target.src = "/no-image.png")}
                        className="w-full max-w-[160px] h-20 object-cover rounded shadow-sm mx-auto"
                        alt="artikel"
                      />
                    ) : (
                      <div className="w-full max-w-[160px] h-20 bg-gray-100 flex items-center justify-center mx-auto rounded shadow-sm text-gray-400 text-xs">
                        No Image
                      </div>
                    )}
                  </td>

                  {/* Toggle Status */}
                  <td className="px-4 py-4 text-center">
                    <label className="inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={item.status === "active"}
                        onChange={() => toggleStatus(item.id, item.status)}
                      />
                      <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#C7B08A]"></div>
                    </label>
                  </td>

                  {/* Aksi */}
                  <td className="px-4 py-4 text-center">
                    <button
                      onClick={() => deleteArtikel(item.id)}
                      className="px-3 py-1.5 text-sm bg-red-500 text-white rounded hover:bg-red-600 transition"
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}