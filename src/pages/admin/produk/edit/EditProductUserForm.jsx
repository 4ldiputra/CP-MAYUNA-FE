import React, { useEffect, useState } from "react";
import api from "../../../../api/axios";
import { useParams, useNavigate } from "react-router-dom";

export default function EditProductUserForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  // ✅ Ambil base URL dari env dan bangun uploads URL
  const API_BASE_URL = import.meta.env.VITE_API_URL;
  const UPLOADS_BASE_URL = API_BASE_URL?.replace(/\/api$/, '') + '/uploads' || 'http://localhost:5000/uploads';

  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);

  const [formData, setFormData] = useState({
    product_name: "",
    description: "",
    specifications: "",
    regular_price: "",
    stock: "",
    category_id: "",
    subcategory_id: "",
    existingImages: [],
    images: [],
  });

  const [previewNewImages, setPreviewNewImages] = useState([]);

  // Fetch product details
  useEffect(() => {
    const loadProduct = async () => {
      const res = await api.get(`/products/user/${id}`);
      if (res.data.success) {
        const product = res.data.data;

        let parsed = [];
        try {
          parsed = JSON.parse(product.images || "[]");
        } catch {}

        setFormData({
          ...product,
          existingImages: parsed,
          images: [],
        });
      }
    };

    loadProduct();
  }, [id]);

  // Fetch categories
  useEffect(() => {
    api.get("/products/categories").then((res) => {
      if (res.data.success) setCategories(res.data.data);
    });
  }, []);

  // Update subcategory when category_id changes
  useEffect(() => {
    const cat = categories.find((c) => c.id == formData.category_id);
    setSubcategories(cat?.subcategories || []);
  }, [formData.category_id, categories]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setFormData({ ...formData, images: files });
    setPreviewNewImages(files.map((file) => URL.createObjectURL(file)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const fd = new FormData();

    Object.keys(formData).forEach((key) => {
      if (key !== "images" && key !== "existingImages") {
        fd.append(key, formData[key]);
      }
    });

    formData.images.forEach((file) => fd.append("images", file));

    const res = await api.put(`/products/user/${id}`, fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (res.data.success) navigate(-1);
  };

  return (
    <div className="p-6 bg-white rounded shadow">
      <h1 className="text-3xl font-bold mb-6">Edit Produk User</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* OLD IMAGES */}
        <div>
          <p className="font-semibold mb-2">Gambar lama:</p>
          <div className="flex gap-3 flex-wrap">
            {formData.existingImages.length > 0 ? (
              formData.existingImages.map((img, i) => (
                <img
                  key={i}
                  src={`${UPLOADS_BASE_URL}/products/${img}`} // ✅ FIX: TIDAK PAKAI LOCALHOST
                  className="w-24 h-24 object-cover rounded border"
                  onError={(e) => {
                    e.target.src = "/no-image.png";
                  }}
                />
              ))
            ) : (
              <p className="text-gray-400">Tidak ada gambar</p>
            )}
          </div>

          {/* Upload New Images */}
          <p className="font-semibold mt-4">Upload gambar baru</p>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleFileChange}
            className="border p-2 rounded mt-2"
          />

          {/* Preview */}
          {previewNewImages.length > 0 && (
            <div className="flex gap-3 mt-3">
              {previewNewImages.map((src, i) => (
                <img
                  key={i}
                  src={src}
                  className="w-24 h-24 object-cover rounded border"
                />
              ))}
            </div>
          )}
        </div>

        {/* FORM */}
        <form className="space-y-4" onSubmit={handleSubmit}>
          <input
            type="text"
            name="product_name"
            className="border p-2 rounded w-full"
            value={formData.product_name}
            onChange={handleChange}
            placeholder="Nama Produk"
          />

          <select
            name="category_id"
            className="border p-2 rounded w-full"
            value={formData.category_id}
            onChange={handleChange}
          >
            <option value="">Pilih kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <select
            name="subcategory_id"
            className="border p-2 rounded w-full"
            value={formData.subcategory_id}
            onChange={handleChange}
          >
            <option value="">Pilih subkategori</option>
            {subcategories.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>

          <input
            type="number"
            name="regular_price"
            className="border p-2 rounded w-full"
            value={formData.regular_price}
            onChange={handleChange}
            placeholder="Harga Reguler"
          />

          <input
            type="number"
            name="stock"
            className="border p-2 rounded w-full"
            value={formData.stock}
            onChange={handleChange}
            placeholder="Stok"
          />

          <textarea
            name="description"
            className="border p-2 rounded w-full"
            rows="3"
            value={formData.description}
            onChange={handleChange}
            placeholder="Deskripsi"
          />

          <textarea
            name="specifications"
            className="border p-2 rounded w-full"
            rows="3"
            value={formData.specifications}
            onChange={handleChange}
            placeholder="Spesifikasi"
          />

          <button className="bg-black text-white px-6 py-3 rounded w-full">
            Simpan Perubahan
          </button>
        </form>
      </div>
    </div>
  );
}