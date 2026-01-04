// src/pages/admin/data/DataKategoriPage.jsx
import React, { useEffect, useState, useMemo } from "react";
import api from "../../../api/axios";
import { useNavigate } from "react-router-dom";

const DataKategoriPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  // ==========================
  // FETCH CATEGORIES
  // ==========================
  const fetchCategories = async () => {
    try {
      const res = await api.get("/products/categories");
      setCategories(res.data?.data || []);
    } catch (err) {
      console.error("Gagal memuat kategori:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // ==========================
  // DELETE HANDLER
  // ==========================
  const deleteCategory = async (id, name) => {
    if (!window.confirm(`Yakin ingin menghapus kategori "${name}"?`)) return;
    try {
      await api.delete(`/products/categories/${id}`);
      fetchCategories();
    } catch (err) {
      alert("Gagal menghapus kategori. Silakan coba lagi.");
      console.error(err);
    }
  };

  // ==========================
  // SEARCH LOGIC
  // ==========================
  const filteredCategories = useMemo(() => {
    if (!searchTerm) return categories;

    return categories.filter((category) => {
      const categoryNameMatch = category.name.toLowerCase().includes(searchTerm.toLowerCase());
      const subcategoryMatch = category.subcategories?.some((sub) =>
        sub.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      return categoryNameMatch || subcategoryMatch;
    });
  }, [categories, searchTerm]);

  // ==========================
  // RENDER
  // ==========================
  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Data Kategori</h1>
        <button
          onClick={() => navigate("/admin/data/categories/add")}
          className="bg-black text-white px-4 py-2 rounded-md hover:bg-gray-800 transition"
        >
          + Tambah Kategori
        </button>
      </div>

      {/* 🔍 Input Pencarian */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Cari kategori atau subkategori..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#C7B08A]"
        />
      </div>

      {/* Tabel */}
      {loading ? (
        <div className="text-center py-10 text-gray-500">Memuat data kategori...</div>
      ) : (
        <div className="overflow-x-auto bg-white rounded-lg shadow-sm border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/4">
                  Nama Kategori
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/2">
                  Sub Kategori
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/4">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {filteredCategories.length > 0 ? (
                filteredCategories.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {c.name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {c.subcategories && c.subcategories.length > 0 ? (
                        <ul className="list-disc list-inside space-y-1">
                          {c.subcategories.map((s) => (
                            <li key={s.id}>{s.name}</li>
                          ))}
                        </ul>
                      ) : (
                        <span className="text-gray-400 italic">Belum ada sub kategori</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex gap-2">
                        <button
                          onClick={() => navigate(`/admin/data/categories/edit/${c.id}`)}
                          className="px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded-md hover:bg-blue-700 transition"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => navigate(`/admin/data/categories/add-sub/${c.id}`)}
                          className="px-3 py-1 bg-[#C7B08A] text-white text-xs font-medium rounded-md hover:bg-[#b8a07a] transition"
                        >
                          + Sub
                        </button>
                        <button
                          onClick={() => deleteCategory(c.id, c.name)}
                          className="px-3 py-1 bg-red-600 text-white text-xs font-medium rounded-md hover:bg-red-700 transition"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" className="px-6 py-8 text-center text-sm text-gray-500">
                    Tidak ada kategori yang ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default DataKategoriPage;