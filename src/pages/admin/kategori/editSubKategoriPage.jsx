// src/pages/admin/data/EditSubKategoriPage.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../../api/axios";

export default function EditSubKategoriPage() {
  const { id } = useParams(); // kategori_id
  const navigate = useNavigate();

  const [category, setCategory] = useState(null);
  const [subNames, setSubNames] = useState([]);
  const [loading, setLoading] = useState(true);

  // ==========================
  // FETCH DETAIL KATEGORI
  // ==========================
  useEffect(() => {
    const fetchCategory = async () => {
      try {
        const res = await api.get(`/products/categories/${id}`);
        if (!res.data?.success) throw new Error("Data kategori tidak ditemukan");

        const cat = res.data.data;
        setCategory(cat);
        setSubNames(cat.subcategories.map((s) => s.name));
      } catch (err) {
        console.error("Gagal memuat data kategori:", err);
        alert("Gagal mengambil data kategori. Silakan coba lagi.");
        navigate("/admin/data/categories");
      } finally {
        setLoading(false);
      }
    };

    fetchCategory();
  }, [id, navigate]);

  // ==========================
  // HANDLE CHANGE SUBCATEGORY NAME
  // ==========================
  const handleChange = (index, value) => {
    const updated = [...subNames];
    updated[index] = value;
    setSubNames(updated);
  };

  // ==========================
  // HANDLE SUBMIT
  // ==========================
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.put(`/products/categories/${id}`, {
        name: category.name,
        subcategories: subNames.map((name) => ({ name })),
      });

      alert("Perubahan berhasil disimpan!");
      navigate("/admin/data/categories");
    } catch (err) {
      console.error("Gagal menyimpan perubahan:", err);
      alert("Gagal menyimpan perubahan. Silakan coba lagi.");
    }
  };

  // ==========================
  // RENDER
  // ==========================
  if (loading) {
    return (
      <div className="p-8">
        <h1 className="text-3xl font-bold mb-6">Edit Sub Kategori</h1>
        <div className="bg-white p-6 rounded shadow-md max-w-xl">
          <p className="text-center text-gray-500">Memuat data...</p>
        </div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="p-8">
        <h1 className="text-3xl font-bold mb-6">Edit Sub Kategori</h1>
        <div className="bg-white p-6 rounded shadow-md max-w-xl">
          <p className="text-center text-red-500">Kategori tidak ditemukan.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Edit Sub Kategori</h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-lg shadow-md max-w-xl"
      >
        {/* Nama kategori (readonly) */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nama Kategori
          </label>
          <input
            type="text"
            value={category.name}
            readOnly
            className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-100 cursor-not-allowed"
          />
        </div>

        {/* Daftar Sub Kategori */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Daftar Sub Kategori
          </label>
          {subNames.length > 0 ? (
            subNames.map((sub, i) => (
              <input
                key={i}
                type="text"
                value={sub}
                onChange={(e) => handleChange(i, e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md mb-2 focus:outline-none focus:ring-2 focus:ring-[#C7B08A]"
                placeholder={`Subkategori ${i + 1}`}
              />
            ))
          ) : (
            <p className="text-gray-500 italic">Belum ada sub kategori.</p>
          )}
        </div>

        {/* Tombol Aksi */}
        <div className="flex gap-4 mt-6">
          <button
            type="submit"
            className="px-4 py-2 bg-[#C7B08A] text-white rounded-md hover:bg-[#b8a07a] transition"
          >
            Simpan Perubahan
          </button>

          <button
            type="button"
            onClick={() => navigate("/admin/data/categories")}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition"
          >
            Batal
          </button>
        </div>
      </form>
    </div>
  );
}