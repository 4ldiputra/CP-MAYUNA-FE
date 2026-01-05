// src/pages/admin/produk/ProductMitraManagement.jsx
import React, { useState, useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import api from "../../../api/axios";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export default function ProductMitraManagement() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSubcategory, setSelectedSubcategory] = useState("");

  const tableRef = useRef(null);

  // ✅ Ambil base URL dari env dan bangun uploads URL
  const API_BASE_URL = import.meta.env.VITE_API_URL;
  const UPLOADS_BASE_URL = API_BASE_URL?.replace(/\/api$/, '') + '/uploads' || 'http://localhost:5000/uploads';

  // ==========================
  // FETCH DATA
  // ==========================
  const fetchData = async () => {
    try {
      const [catRes, prodRes] = await Promise.all([
        api.get("/products/categories"),
        api.get("/products/mitra"),
      ]);

      if (catRes.data?.success) {
        setCategories(catRes.data.data);
      }

      if (prodRes.data?.success) {
        const formatted = prodRes.data.data.map((p) => {
          let arr = [];
          try {
            arr = JSON.parse(p.images || "[]");
          } catch (e) {
            // ignore invalid JSON
          }
          return { ...p, image: arr.length > 0 ? arr[0] : null };
        });
        setProducts(formatted);
      }
    } catch (err) {
      console.error("Gagal memuat data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ==========================
  // MAPPING NAMA
  // ==========================
  const categoryMap = useMemo(() => {
    const map = {};
    categories.forEach((cat) => {
      map[cat.id] = cat.name;
    });
    return map;
  }, [categories]);

  const subcategoryMap = useMemo(() => {
    const map = {};
    categories.forEach((cat) => {
      cat.subcategories.forEach((sub) => {
        map[sub.id] = sub.name;
      });
    });
    return map;
  }, [categories]);

  const subcategoriesForSelectedCategory = useMemo(() => {
    const cat = categories.find((c) => c.id === Number(selectedCategory));
    return cat ? cat.subcategories : [];
  }, [categories, selectedCategory]);

  // ==========================
  // FILTER LOGIC
  // ==========================
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        p.product_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.description || "")
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        (p.specifications || "")
          .toLowerCase()
          .includes(searchTerm.toLowerCase());

      const matchesCategory =
        !selectedCategory || p.category_id === Number(selectedCategory);

      const matchesSubcategory =
        !selectedSubcategory ||
        p.subcategory_id === Number(selectedSubcategory);

      return matchesSearch && matchesCategory && matchesSubcategory;
    });
  }, [products, searchTerm, selectedCategory, selectedSubcategory]);

  // ==========================
  // HANDLE DOWNLOAD PDF
  // ==========================
  const handleDownloadPDF = async () => {
    if (filteredProducts.length === 0) {
      alert("Tidak ada data untuk diunduh.");
      return;
    }

    alert("Sedang membuat PDF... Tunggu sebentar.");

    const input = tableRef.current;
    const pdf = new jsPDF("landscape", "mm", "a4");
    const pageWidth = pdf.internal.pageSize.getWidth();

    try {
      const canvas = await html2canvas(input, {
        scale: 1.5,
        useCORS: true,
        logging: false,
      });

      const imgWidth = pageWidth - 20;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      pdf.addImage(
        canvas.toDataURL("image/png"),
        "PNG",
        10,
        15,
        imgWidth,
        imgHeight
      );
      pdf.save(`Produk-Mitra_${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (err) {
      console.error("Error generating PDF:", err);
      alert("Gagal membuat PDF. Coba lagi.");
    }
  };

  // ==========================
  // DELETE HANDLER
  // ==========================
  const handleDelete = async (id) => {
    if (!window.confirm("Yakin ingin menghapus produk?")) return;
    try {
      await api.delete(`/products/mitra/${id}`);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      alert("Gagal menghapus produk");
    }
  };

  // ==========================
  // RENDER
  // ==========================
  return (
    <div className="p-6">
      {/* Header dengan tombol */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-800">PRODUK MITRA</h1>
        <div className="flex gap-3 flex-wrap">
          {/* Tombol Unduh PDF - MERAH + IKON */}
          <button
            onClick={handleDownloadPDF}
            disabled={loading || filteredProducts.length === 0}
            className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition ${
              loading || filteredProducts.length === 0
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

          {/* Tombol Tambah Produk */}
          <Link
            to="/admin/products/upload-mitra"
            className="bg-[#C7B08A] text-white px-5 py-2 rounded-full hover:bg-[#b8a07a] transition flex items-center gap-2"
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
                d="M12 6v6m0 0v6m0-6h6m-6 0H6"
              />
            </svg>
            Tambah Produk
          </Link>
        </div>
      </div>

      {/* 🔍 Pencarian & Filter */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <input
          type="text"
          placeholder="Cari nama, deskripsi, atau spesifikasi..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#C7B08A] flex-1"
        />

        <select
          value={selectedCategory}
          onChange={(e) => {
            setSelectedCategory(e.target.value);
            setSelectedSubcategory("");
          }}
          className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#C7B08A]"
        >
          <option value="">Semua Kategori</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        {selectedCategory && (
          <select
            value={selectedSubcategory}
            onChange={(e) => setSelectedSubcategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#C7B08A]"
          >
            <option value="">Semua Subkategori</option>
            {subcategoriesForSelectedCategory.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Tabel — Dibungkus ref untuk PDF */}
      <div ref={tableRef}>
        {loading ? (
          <div className="text-center py-10 text-gray-500">Memuat...</div>
        ) : (
          <ProductTable
            products={filteredProducts}
            categoryMap={categoryMap}
            subcategoryMap={subcategoryMap}
            onDelete={handleDelete}
            uploadsBaseUrl={UPLOADS_BASE_URL} // ✅ dikirim ke komponen anak
          />
        )}
      </div>
    </div>
  );
}

// ==========================
// SUB-COMPONENT: TABEL
// ==========================
function ProductTable({ products, categoryMap, subcategoryMap, onDelete, uploadsBaseUrl }) {
  return (
    <div className="overflow-x-auto bg-white rounded-lg shadow-sm border border-gray-200">
      <table className="min-w-full divide-y divide-gray-200 text-xs sm:text-sm">
        <thead className="bg-gray-50">
          <tr>
            {[
              "Nama",
              "Gambar",
              "Deskripsi",
              "Spesifikasi",
              "Kategori",
              "Subkategori",
              "Harga",
              "Stok",
              "Aksi",
            ].map((header) => (
              <th
                key={header}
                className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {products.length > 0 ? (
            products.map((p) => (
              <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-3 py-3 text-sm font-medium text-gray-900 max-w-xs break-words">
                  {p.product_name}
                </td>
                <td className="px-3 py-3">
                  {p.image ? (
                    <img
                      src={`${uploadsBaseUrl}/products/${p.image}`} // ✅ TIDAK PAKAI LOCALHOST
                      alt={p.product_name}
                      className="w-16 h-16 object-cover rounded border"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gray-200 rounded flex items-center justify-center text-[10px] text-gray-500">
                      —
                    </div>
                  )}
                </td>

                <td className="px-3 py-3 text-sm text-gray-900 max-w-xs break-words">
                  {p.description || "-"}
                </td>
                <td className="px-3 py-3 text-sm text-gray-900 max-w-xs break-words">
                  {p.specifications || "-"}
                </td>
                <td className="px-3 py-3 text-sm text-gray-900">
                  {categoryMap[p.category_id] || "-"}
                </td>
                <td className="px-3 py-3 text-sm text-gray-900">
                  {subcategoryMap[p.subcategory_id] || "-"}
                </td>
                <td className="px-3 py-3 text-sm font-medium text-gray-900">
                  Rp
                  {Number(p.discount_price || p.regular_price).toLocaleString(
                    "id-ID"
                  )}
                </td>
                <td className="px-3 py-3 text-sm text-gray-900">
                  {p.stock || 0} pcs
                </td>
                <td className="px-3 py-3 whitespace-nowrap text-sm">
                  <div className="flex gap-2">
                    {/* Tombol Edit dengan ikon */}
                    <Link
                      to={`/admin/products/edit-mitra/${p.id}`}
                      className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-md hover:bg-blue-700 transition"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-3.5 w-3.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                        />
                      </svg>
                      Edit
                    </Link>

                    {/* Tombol Hapus dengan ikon */}
                    <button
                      onClick={() => onDelete(p.id)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-red-600 text-white text-xs font-medium rounded-md hover:bg-red-700 transition"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-3.5 w-3.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                      Hapus
                    </button>
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan="9"
                className="px-6 py-8 text-center text-sm text-gray-500"
              >
                Tidak ada produk yang ditemukan.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}