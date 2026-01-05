// src/pages/user/ProductDetailPage.jsx
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../api/axios";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

// ✅ Ambil base URL dari env dan bangun uploads URL
const API_BASE_URL = import.meta.env.VITE_API_URL;
const UPLOADS_BASE_URL = API_BASE_URL?.replace(/\/api$/, '') + '/uploads' || 'http://localhost:5000/uploads';

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const roleId = localStorage.getItem("role_id");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const endpoint =
          roleId === "2"
            ? `/products/mitra/${id}`
            : `/products/user/${id}`;

        const res = await api.get(endpoint);

        if (res.data.success && res.data.data) {
          const p = res.data.data;
          let imgArr = [];
          try {
            imgArr = JSON.parse(p.images || "[]");
          } catch {
            imgArr = [];
          }

          const regularPrice = Number(p.regular_price);
          const displayPrice =
            roleId === "2"
              ? Number(p.discount_price || regularPrice)
              : regularPrice;

          const formattedProduct = {
            id: p.id,
            name: p.product_name,
            category: p.category_name || "",
            category_id: p.category_id,
            price: displayPrice,
            regular_price: regularPrice,
            old_price: roleId === "2" && p.discount_price ? regularPrice : null,
            images: imgArr.map(
              (img) => `${UPLOADS_BASE_URL}/products/${img}` // ✅ FIX: TIDAK PAKAI LOCALHOST
            ),
            description: p.description || "",
            specifications: p.specifications || "",
          };

          setProduct(formattedProduct);
        } else {
          setError("Produk tidak ditemukan.");
        }
      } catch (err) {
        console.error("❌ Gagal memuat detail produk:", err);
        setError("Terjadi kesalahan saat memuat produk.");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id, roleId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#B7A277]"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-red-500 text-xl">{error}</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500 text-xl">Produk tidak ditemukan.</div>
      </div>
    );
  }

  return (
    <>
      <Navbar activePage="catalog" />

      <div className="px-4 sm:px-6 py-6 md:py-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Gambar Produk */}
            <div className="lg:w-1/2">
              {product.images.length > 0 ? (
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="w-full h-auto object-cover rounded-lg shadow-lg"
                  onError={(e) => (e.target.src = "/no-image.png")}
                />
              ) : (
                <div className="w-full h-64 bg-gray-200 flex items-center justify-center rounded-lg">
                  <span className="text-gray-500">No Image Available</span>
                </div>
              )}
            </div>

            {/* Detail Produk */}
            <div className="lg:w-1/2">
              <h1 className="text-2xl sm:text-3xl font-bold mb-2">
                {product.name}
              </h1>
              {product.category && (
                <p className="text-sm text-gray-500 mb-4">
                  Kategori: {product.category}
                </p>
              )}

              <div className="flex items-center gap-2 mb-4">
                <p className="text-xl font-bold text-[#B7A277]">
                  Rp{product.price.toLocaleString("id-ID")}
                </p>
                {roleId === "2" &&
                  product.old_price &&
                  product.old_price > product.price && (
                    <p className="text-gray-400 line-through text-sm">
                      Rp{product.old_price.toLocaleString("id-ID")}
                    </p>
                  )}
              </div>

              {product.description && (
                <div className="mb-6">
                  <h3 className="font-semibold mb-2">Deskripsi</h3>
                  <p className="text-gray-700 whitespace-pre-line">
                    {product.description}
                  </p>
                </div>
              )}

              {product.specifications && (
                <div className="mb-6">
                  <h3 className="font-semibold mb-2">Spesifikasi</h3>
                  <p className="text-gray-700 whitespace-pre-line">
                    {product.specifications}
                  </p>
                </div>
              )}

              {/* Tombol Aksi */}
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    alert("Tombol ini bisa ditambahkan nanti!");
                  }}
                  className="bg-[#B7A277] text-white px-6 py-2 rounded-lg hover:bg-[#A9946A] transition"
                >
                  Tambah ke Keranjang
                </button>
                <button
                  onClick={() => window.history.back()}
                  className="border border-[#B7A277] text-[#B7A277] px-6 py-2 rounded-lg hover:bg-[#E9E0D2] transition"
                >
                  Kembali
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
}