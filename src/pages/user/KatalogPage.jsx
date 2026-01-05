// src/pages/user/KatalogPage.jsx
import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { cartService } from "../../services/cartService";
import SuggestionForm from "../../components/SuggestionForm";

const isUserLoggedIn = () => {
  return (
    localStorage.getItem("isLoggedIn") === "true" &&
    localStorage.getItem("role_id") !== null
  );
};

// ✅ Ambil base URL dari env dan bangun uploads URL
const API_BASE_URL = import.meta.env.VITE_API_URL;
const UPLOADS_BASE_URL = API_BASE_URL?.replace(/\/api$/, '') + '/uploads' || 'http://localhost:5000/uploads';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${GEMINI_API_KEY}`;

export default function KatalogPage() {
  const [products, setProducts] = useState([]);
  const [originalProducts, setOriginalProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilters, setActiveFilters] = useState({
    categoryId: null,
    priceRange: null,
    sort: "terlaris",
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [aiLoading, setAiLoading] = useState(false);

  const [categories, setCategories] = useState([]);
  const roleId = localStorage.getItem("role_id");
  const [addingToCart, setAddingToCart] = useState({});
  const [banner, setBanner] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  const priceRanges = [
    { label: "Rp0 - Rp500.000", min: 0, max: 500000 },
    { label: "Rp500.000 - Rp1.000.000", min: 500000, max: 1000000 },
    { label: "Rp1.000.000 - Rp2.000.000", min: 1000000, max: 2000000 },
    { label: "Rp2.000.000+", min: 2000000, max: Infinity },
  ];

  const fetchAiRecommendations = async (query) => {
    if (!GEMINI_API_KEY || query.trim().length < 2) {
      setAiSuggestions([]);
      return;
    }

    setAiLoading(true);
    try {
      const priceMatch = query.match(/\b(\d{3,6})\b/);
      const targetPrice = priceMatch
        ? parseInt(priceMatch[0], 10) * 1000
        : null;
      const priceRange = targetPrice
        ? { min: Math.max(0, targetPrice * 0.8), max: targetPrice * 1.2 }
        : null;

      const productData = originalProducts.map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        price: p.price,
      }));

      const prompt = `
      Kamu adalah asisten belanja pintar. Tugasmu: bantu pengguna menemukan produk berdasarkan permintaannya.

      Daftar produk (ID | Nama | Kategori | Harga):
      ${productData
        .map((p) => `${p.id} | ${p.name} | ${p.category} | ${p.price}`)
        .join("\n")}

      Permintaan pengguna: "${query}"

      Instruksi:
      1. Pahami maksud pengguna — apakah dia ingin produk tertentu? Berapa harganya?
      2. Jika ada angka (misal: 200), anggap itu harga dalam ribuan rupiah (200 = 200.000).
      3. Rekomendasikan maksimal 9 produk yang:
          - Relevan dengan kata kunci (misal: "kemeja")
          - Harganya sesuai rentang (jika disebutkan)
      4. Jawab HANYA dengan format JSON array berisi ID produk: [1, 5, 12, ...]
      5. Jika tidak ada yang relevan, jawab: []

      Contoh:
      Input: "kemeja harga 200 ribu"
      Output: [3, 7, 15]

      JANGAN tambahkan penjelasan, komentar, atau teks lain. Hanya output JSON array.
    `;

      const response = await fetch(GEMINI_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      });

      const data = await response.json();

      if (data.error) {
        console.error("❌ Gemini API error:", data.error);
        setAiSuggestions([]);
        return;
      }

      let aiIds = [];
      if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
        const textResponse = data.candidates[0].content.parts[0].text.trim();
        console.log("🔍 AI Response Raw:", textResponse);

        try {
          let parsed = null;
          try {
            parsed = JSON.parse(textResponse);
          } catch (e) {
            const numbers = textResponse.match(/\d+/g);
            if (numbers) {
              aiIds = numbers.map(Number).filter((id) => !isNaN(id));
            }
          }

          if (Array.isArray(parsed)) {
            aiIds = parsed.filter((id) => !isNaN(id));
          }

          const recommendedProducts = originalProducts.filter((p) =>
            aiIds.includes(p.id)
          );
          setAiSuggestions(recommendedProducts);

          console.log("✅ AI Rekomendasi ID:", aiIds);
          console.log("✅ Produk Rekomendasi:", recommendedProducts);
        } catch (parseError) {
          console.error("❌ Gagal parse AI response:", textResponse);
          setAiSuggestions([]);
        }
      } else {
        setAiSuggestions([]);
      }
    } catch (err) {
      console.error("❌ Gagal mendapatkan rekomendasi AI:", err);
      setAiSuggestions([]);
    } finally {
      setAiLoading(false);
    }
  };

  const fetchBanner = async () => {
    try {
      const res = await api.get("/articles/active");
      if (res.data.success && res.data.data.length > 0) {
        const banners = res.data.data.map((article) => ({
          id: article.id,
          imageUrl: `${UPLOADS_BASE_URL}/articles/${article.image_url}`, // ✅ FIX: TIDAK PAKAI LOCALHOST
        }));
        setBanner(banners);
      }
    } catch (err) {
      console.error("❌ Gagal memuat banner:", err);
      setBanner(null);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await api.get("/products/categories");
      if (res.data.success) {
        setCategories(res.data.data);
      }
    } catch (err) {
      console.error("❌ Gagal memuat kategori:", err);
    }
  };

  const fetchProducts = async () => {
    try {
      const endpoint = roleId === "2" ? "/products/mitra" : "/products/user";
      const res = await api.get(endpoint);

      if (res.data.success) {
        const formatted = res.data.data.map((p) => {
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

          return {
            id: p.id,
            name: p.product_name,
            category: p.category_name || "",
            category_id: p.category_id,
            price: displayPrice,
            regular_price: regularPrice,
            old_price: roleId === "2" && p.discount_price ? regularPrice : null,
            image:
              imgArr.length > 0
                ? `${UPLOADS_BASE_URL}/products/${imgArr[0]}` // ✅ FIX: TIDAK PAKAI LOCALHOST
                : null,
            description: p.description || "",
            specifications: p.specifications || "",
          };
        });
        setProducts(formatted);
        setOriginalProducts(formatted);
      }
    } catch (err) {
      console.error("❌ Gagal memuat produk:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    if (!isLoggedIn || !roleId) {
      alert("Silakan login terlebih dahulu!");
      window.location.href = "/login";
      return;
    }

    fetchProducts();
    fetchCategories();
    fetchBanner();
  }, []);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchQuery.trim()) {
        fetchAiRecommendations(searchQuery);
      } else {
        setAiSuggestions([]);
      }
    }, 600);

    return () => clearTimeout(handler);
  }, [searchQuery]);

  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 9;

  const applyFilters = (productsList) => {
    if (!productsList) return [];
    let filtered = [...productsList];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q) ||
          (p.description && p.description.toLowerCase().includes(q))
      );
    }

    if (activeFilters.categoryId !== null) {
      filtered = filtered.filter(
        (p) => p.category_id === activeFilters.categoryId
      );
    }

    if (activeFilters.priceRange) {
      const { min, max } = activeFilters.priceRange;
      filtered = filtered.filter((p) => p.price >= min && p.price <= max);
    }

    if (activeFilters.sort === "harga_asc") {
      filtered.sort((a, b) => a.price - b.price);
    } else if (activeFilters.sort === "harga_desc") {
      filtered.sort((a, b) => b.price - a.price);
    }

    return filtered;
  };

  const filteredProducts = applyFilters(products);
  const shouldShowAi =
    searchQuery.trim() &&
    aiSuggestions.length > 0 &&
    filteredProducts.length === 0;
  const displayProducts = shouldShowAi ? aiSuggestions : filteredProducts;

  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = displayProducts.slice(
    indexOfFirstProduct,
    indexOfLastProduct
  );
  const totalPages = Math.ceil(displayProducts.length / productsPerPage);

  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const removeFilter = (filterKey) => {
    setActiveFilters((prev) => ({ ...prev, [filterKey]: null }));
    setCurrentPage(1);
  };

  const clearSearch = () => {
    setSearchQuery("");
    setCurrentPage(1);
  };

  const renderActiveFilters = () => {
    const filters = [];

    if (searchQuery) {
      filters.push(
        <span
          key="search"
          className="bg-[#E9E0D2] text-[#5C4D33] px-3 py-1 rounded-full text-sm flex items-center gap-1"
        >
          Cari: "{searchQuery}"
          <button
            onClick={clearSearch}
            className="ml-1 text-xs hover:text-[#4A3E2A]"
          >
            x
          </button>
        </span>
      );
    }

    if (activeFilters.categoryId !== null && categories) {
      const cat = categories.find((c) => c.id === activeFilters.categoryId);
      filters.push(
        <span
          key="category"
          className="bg-[#E9E0D2] text-[#5C4D33] px-3 py-1 rounded-full text-sm flex items-center gap-1"
        >
          Kategori: {cat?.name || "Tidak diketahui"}
          <button
            onClick={() => removeFilter("categoryId")}
            className="ml-1 text-xs hover:text-[#4A3E2A]"
          >
            x
          </button>
        </span>
      );
    }

    if (activeFilters.priceRange) {
      filters.push(
        <span
          key="price"
          className="bg-[#E9E0D2] text-[#5C4D33] px-3 py-1 rounded-full text-sm flex items-center gap-1"
        >
          Harga: {activeFilters.priceRange.label}
          <button
            onClick={() => removeFilter("priceRange")}
            className="ml-1 text-xs hover:text-[#4A3E2A]"
          >
            x
          </button>
        </span>
      );
    }

    return filters.length > 0 ? (
      <div className="flex flex-wrap gap-2 mb-4">
        <span className="font-semibold mr-2">Filter Aktif:</span>
        {filters}
      </div>
    ) : null;
  };

  const renderFilterDrawer = () => (
    <div
      className={`fixed inset-0 z-50 transform ${
        showFilters ? "translate-x-0" : "translate-x-full"
      } transition-transform duration-300 ease-in-out md:hidden`}
    >
      <div
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={() => setShowFilters(false)}
      ></div>
      <div className="relative w-80 bg-white h-full p-6 overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">Filter</h2>
          <button
            onClick={() => setShowFilters(false)}
            className="text-gray-600 hover:text-gray-900"
          >
            ✕
          </button>
        </div>
        {renderFilterContent()}
      </div>
    </div>
  );

  const renderFilterContent = () => (
    <>
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3">Per Kategori</h3>
        <ul className="space-y-2">
          {categories.map((cat) => (
            <li key={cat.id}>
              <button
                onClick={() => {
                  setActiveFilters((prev) => ({
                    ...prev,
                    categoryId: prev.categoryId === cat.id ? null : cat.id,
                  }));
                  setCurrentPage(1);
                }}
                className={`w-full text-left px-3 py-2 rounded ${
                  activeFilters.categoryId === cat.id
                    ? "bg-[#E9E0D2] text-[#5C4D33] font-medium"
                    : "hover:bg-gray-100"
                }`}
              >
                {cat.name}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-3">Per Harga</h3>
        <ul className="space-y-2">
          {priceRanges.map((range) => (
            <li key={range.label}>
              <button
                onClick={() => {
                  setActiveFilters((prev) => ({
                    ...prev,
                    priceRange:
                      prev.priceRange?.label === range.label ? null : range,
                  }));
                  setCurrentPage(1);
                }}
                className={`w-full text-left px-3 py-2 rounded ${
                  activeFilters.priceRange?.label === range.label
                    ? "bg-[#E9E0D2] text-[#5C4D33] font-medium"
                    : "hover:bg-gray-100"
                }`}
              >
                {range.label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );

  const renderSidebar = () => (
    <div className="hidden md:block w-64 bg-white p-6 shadow-md rounded-lg">
      <h2 className="text-xl font-bold mb-4">Filter</h2>
      {renderFilterContent()}
    </div>
  );

  const handleAddToCart = async (productId) => {
    if (!isUserLoggedIn()) {
      alert("Silakan login terlebih dahulu!");
      window.location.href = "/login";
      return;
    }

    const product = products.find((p) => p.id === productId);
    if (!product) {
      alert("Produk tidak ditemukan");
      return;
    }

    const currentRoleId = localStorage.getItem("role_id");
    let priceToSend =
      currentRoleId === "2" ? product.price : product.regular_price;

    setAddingToCart((prev) => ({ ...prev, [productId]: true }));

    try {
      const result = await cartService.addToCart(productId, 1, priceToSend);

      if (result.success) {
        const currentCount = Number(localStorage.getItem("cart_count")) || 0;
        localStorage.setItem("cart_count", currentCount + 1);
        window.dispatchEvent(new Event("cartUpdated"));
        alert("Produk berhasil ditambahkan ke keranjang!");
      }
    } catch (err) {
      console.error("Error adding to cart:", err);
      alert("Terjadi kesalahan saat menambahkan ke keranjang");
    } finally {
      setAddingToCart((prev) => ({ ...prev, [productId]: false }));
    }
  };

  return (
    <>
      <Navbar activePage="catalog" />

      <div className="px-4 sm:px-6 py-6 md:py-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <h1 className="text-2xl sm:text-3xl font-bold">
              {roleId === "2" ? "Katalog Produk Mitra" : "Katalog"}
            </h1>
            <div className="relative w-full sm:w-80">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari produk atau kategori..."
                className="w-full px-4 py-2 pr-10 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#B7A277]"
              />
              {searchQuery && (
                <button
                  onClick={clearSearch}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              )}
            </div>
            <button
              onClick={() => setShowFilters(true)}
              className="md:hidden bg-[#B7A277] text-white px-4 py-2 rounded-lg"
            >
              Filter
            </button>
          </div>

          {/* BANNER MARQUEE */}
          {banner && banner.length > 0 && (
            <div className="mb-8 overflow-hidden rounded-lg shadow-lg bg-white">
              <div className="flex animate-marquee whitespace-nowrap">
                {[...banner, ...banner].map((item, index) => (
                  <img
                    key={index}
                    src={item.imageUrl}
                    alt={`Banner ${index}`}
                    className="h-48 sm:h-56 md:h-64 object-cover"
                  />
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col md:flex-row gap-6">
            {renderSidebar()}

            <div className="flex-1">
              {renderActiveFilters()}

              {aiLoading && searchQuery.trim() && (
                <div className="mb-4 text-sm text-[#B7A277] flex items-center">
                  <svg
                    className="animate-spin h-4 w-4 mr-2"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="10"
                      fill="none"
                      strokeWidth="4"
                      stroke="currentColor"
                      strokeOpacity="0.2"
                    />
                    <path
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      fill="currentColor"
                    />
                  </svg>
                  Mencari rekomendasi AI...
                </div>
              )}

              {loading ? (
                <p className="text-center py-10">Memuat produk...</p>
              ) : currentProducts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {currentProducts.map((item) => (
                    <div
                      key={item.id}
                      className="border rounded-lg shadow overflow-hidden group bg-white"
                    >
                      <div className="relative">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-48 object-cover"
                          onError={(e) => (e.target.src = "/no-image.png")}
                        />
                        <button className="absolute top-3 right-3 bg-white p-2 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={1.5}
                            stroke="currentColor"
                            className="w-5 h-5 text-[#B7A277]"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m4.5-7.5h-6a3 3 0 00-3 3v10.5a3 3 0 003 3h12a3 3 0 003-3V9a3 3 0 00-3-3h-6z"
                            />
                          </svg>
                        </button>
                      </div>
                      <div className="p-4">
                        {item.category && (
                          <p className="text-sm text-gray-500">
                            {item.category}
                          </p>
                        )}
                        <p className="font-semibold mb-2 line-clamp-1">
                          {item.name}
                        </p>

                        {item.description && (
                          <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                            {item.description}
                          </p>
                        )}

                        {item.specifications && (
                          <p className="text-xs text-gray-500 mb-2">
                            <span className="font-medium">Spesifikasi:</span>{" "}
                            {item.specifications}
                          </p>
                        )}

                        <div className="flex items-center gap-2 mb-3">
                          <p className="text-lg font-bold text-[#B7A277]">
                            Rp{item.price.toLocaleString("id-ID")}
                          </p>
                          {roleId === "2" &&
                            item.old_price &&
                            item.old_price > item.price && (
                              <p className="text-gray-400 line-through text-sm">
                                Rp{item.old_price.toLocaleString("id-ID")}
                              </p>
                            )}
                        </div>

                        <button
                          onClick={() => handleAddToCart(item.id)}
                          disabled={addingToCart[item.id]}
                          className={`w-full py-2 rounded-lg font-medium transition ${
                            addingToCart[item.id]
                              ? "bg-gray-400 cursor-not-allowed"
                              : "bg-[#B7A277] text-white hover:bg-[#A9946A]"
                          }`}
                        >
                          {addingToCart[item.id]
                            ? "Menambahkan..."
                            : "Tambah ke Keranjang"}
                        </button>
                        <button
                          onClick={() =>
                            (window.location.href = `/product/${item.id}`)
                          }
                          className="w-full mt-2 py-2 rounded-lg font-medium bg-white border border-[#B7A277] text-[#B7A277] hover:bg-[#E9E0D2] transition"
                        >
                          Lihat Detail
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center py-10 text-gray-500">
                  {searchQuery
                    ? `Tidak ada produk ditemukan untuk "${searchQuery}". Coba kata kunci lain.`
                    : "Tidak ada produk ditemukan."}
                </p>
              )}

              {totalPages > 1 && (
                <div className="flex justify-center mt-8">
                  <nav>
                    <ul className="inline-flex -space-x-px">
                      {[...Array(totalPages)].map((_, i) => {
                        const pageNum = i + 1;
                        return (
                          <li key={pageNum}>
                            <button
                              onClick={() => paginate(pageNum)}
                              className={`px-3 py-2 text-sm leading-tight border ${
                                currentPage === pageNum
                                  ? "bg-[#B7A277] border-[#B7A277] text-white"
                                  : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                              }`}
                            >
                              {pageNum}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </nav>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {renderFilterDrawer()}
      <SuggestionForm />
      <Footer />

      <style jsx>{`
        .animate-marquee {
          animation: marquee 20s linear infinite;
        }
        @keyframes marquee {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
      `}</style>
    </>
  );
}