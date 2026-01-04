// src/pages/admin/kategori/AddSubKategoriPage.jsx
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../../api/axios";

const AddSubKategoriPage = () => {
  const { id } = useParams(); // kategori_id
  const navigate = useNavigate();

  const [categoryName, setCategoryName] = useState("");
  const [subName, setSubName] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Fetch hanya nama kategori (opsional: bisa juga langsung dari API by ID)
  useEffect(() => {
    const fetchCategory = async () => {
      try {
        const res = await api.get("/products/categories");
        const category = res.data.data.find((c) => c.id == id);
        if (!category) {
          alert("Kategori tidak ditemukan.");
          navigate("/admin/data/categories");
          return;
        }
        setCategoryName(category.name);
      } catch (err) {
        console.error("Gagal memuat kategori:", err);
        alert("Gagal memuat data kategori.");
        navigate("/admin/data/categories");
      } finally {
        setLoading(false);
      }
    };

    fetchCategory();
  }, [id, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subName.trim()) {
      alert("Nama subkategori wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/products/subcategories", {
        category_id: id,
        name: subName.trim(),
      });
      alert("Subkategori berhasil ditambahkan!");
      navigate("/admin/data/categories");
    } catch (err) {
      console.error("Error menambah subkategori:", err);
      alert("Gagal menambah subkategori. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <h1 className="text-3xl font-bold mb-6">Tambah Sub Kategori</h1>
        <div className="bg-white p-6 rounded-lg shadow-md max-w-xl">
          <p className="text-center text-gray-500">Memuat kategori...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Tambah Sub Kategori</h1>
      <div className="bg-white p-6 rounded-lg shadow-md max-w-xl">
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Kategori
          </label>
          <input
            type="text"
            value={categoryName}
            disabled
            className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-100 cursor-not-allowed"
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nama Sub Kategori
          </label>
          <input
            type="text"
            value={subName}
            onChange={(e) => setSubName(e.target.value)}
            placeholder="Masukkan nama subkategori"
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#C7B08A]"
          />
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={submitting}
            className={`px-4 py-2 rounded-md ${
              submitting
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-[#C7B08A] hover:bg-[#b8a07a]"
            } text-white transition`}
          >
            {submitting ? "Menambah..." : "Tambah Subkategori"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/admin/data/categories")}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition"
          >
            Batal
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddSubKategoriPage;