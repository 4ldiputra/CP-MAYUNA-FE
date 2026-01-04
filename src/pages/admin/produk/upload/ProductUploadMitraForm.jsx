import React, { useState, useEffect } from "react";
import api from "../../../../api/axios";
import { useNavigate } from "react-router-dom";

export default function ProductUploadMitraForm() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    product_name: "",
    description: "",
    specifications: "",
    regular_price: "",
    discount_price: "",
    stock: "",
    category_id: "",
    subcategory_id: "",
    image: null, // tetap disini
  });

  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    api.get("/products/categories").then((res) => {
      if (res.data.success) setCategories(res.data.data);
    });
  }, []);

  const handleCategoryChange = (e) => {
    const id = e.target.value;
    const cat = categories.find((c) => c.id == id);

    setFormData({ ...formData, category_id: id });
    setSubcategories(cat?.subcategories || []);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const fd = new FormData();

    // 🔥 semua data kecuali gambar
    fd.append("product_name", formData.product_name);
    fd.append("description", formData.description);
    fd.append("specifications", formData.specifications);
    fd.append("regular_price", formData.regular_price);
    fd.append("discount_price", formData.discount_price);
    fd.append("stock", formData.stock);
    fd.append("category_id", formData.category_id);
    fd.append("subcategory_id", formData.subcategory_id);

    // 🔥 kirim gambar sebagai "images" sesuai backend lama
    if (formData.image) {
      fd.append("images", formData.image);
    }

    const res = await api.post("/products/mitra", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (res.data.success) navigate(-1);
  };

  return (
    <div className="p-6 bg-white rounded shadow">
      <h1 className="text-3xl font-bold mb-6 text-center">Upload Produk Mitra</h1>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <input
          className="border p-2 w-full rounded"
          placeholder="Nama Produk"
          onChange={(e) =>
            setFormData({ ...formData, product_name: e.target.value })
          }
        />

        <select className="border p-2 w-full rounded" onChange={handleCategoryChange}>
          <option value="">Pilih Kategori</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <select
          className="border p-2 w-full rounded"
          onChange={(e) =>
            setFormData({ ...formData, subcategory_id: e.target.value })
          }
        >
          <option value="">Pilih Subkategori</option>
          {subcategories.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>

        <input
          type="number"
          className="border p-2 w-full rounded"
          placeholder="Harga Normal"
          onChange={(e) =>
            setFormData({ ...formData, regular_price: e.target.value })
          }
        />

        <input
          type="number"
          className="border p-2 w-full rounded"
          placeholder="Harga Mitra"
          onChange={(e) =>
            setFormData({ ...formData, discount_price: e.target.value })
          }
        />

        <input
          type="number"
          className="border p-2 w-full rounded"
          placeholder="Stok"
          onChange={(e) =>
            setFormData({ ...formData, stock: e.target.value })
          }
        />

        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const img = e.target.files[0];
            setFormData({ ...formData, image: img });
            setPreviewImage(URL.createObjectURL(img));
          }}
        />

        {previewImage && (
          <img src={previewImage} className="w-24 h-24 rounded object-cover" />
        )}

        <textarea
          className="border p-2 w-full rounded"
          rows="3"
          placeholder="Deskripsi"
          onChange={(e) =>
            setFormData({ ...formData, description: e.target.value })
          }
        />

        <textarea
          className="border p-2 w-full rounded"
          rows="3"
          placeholder="Spesifikasi Produk"
          onChange={(e) =>
            setFormData({ ...formData, specifications: e.target.value })
          }
        />

        <button className="bg-black text-white px-6 py-3 rounded w-full">
          Upload Produk
        </button>
      </form>
    </div>
  );
}
