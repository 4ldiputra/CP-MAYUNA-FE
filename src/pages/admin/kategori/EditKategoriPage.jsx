import React, { useEffect, useState } from "react";
import api from "../../../api/axios";
import { useNavigate, useParams } from "react-router-dom";

const EditKategoriPage = () => {
  const { id } = useParams();
  const [category, setCategory] = useState(null);
  const [name, setName] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/products/categories").then((res) => {
      const f = res.data.data.find((c) => c.id == id);
      setCategory(f);
      setName(f.name);
    });
  }, [id]);

  const handleSubmit = async () => {
    try {
      await api.put(`/products/categories/${id}`, { name });
      navigate("/admin/data/categories");
    } catch (err) {
      console.error(err);
    }
  };

  if (!category) return <div>Loading...</div>;

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Edit Data Kategori</h1>

      <input
        type="text"
        className="border p-2 rounded w-1/2"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <div className="mt-4 space-x-4">
        <button onClick={handleSubmit} className="bg-black text-white px-5 py-2 rounded">
          Simpan Perubahan
        </button>

        <button onClick={() => navigate(-1)} className="bg-gray-300 px-5 py-2 rounded">
          Batal
        </button>
      </div>
    </div>
  );
};

export default EditKategoriPage;
