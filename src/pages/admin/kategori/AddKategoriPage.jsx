import React, { useState } from "react";
import api from "../../../api/axios";
import { useNavigate } from "react-router-dom";

const AddKategoriPage = () => {
  const [name, setName] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async () => {
    try {
      await api.post("/products/categories", { name });
      navigate("/admin/data/categories");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Tambah Kategori</h1>

      <input
        type="text"
        className="border p-2 rounded w-1/2"
        placeholder="Nama Kategori"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <div className="mt-4 space-x-4">
        <button onClick={handleSubmit} className="bg-black text-white px-5 py-2 rounded">
          Simpan
        </button>

        <button onClick={() => navigate(-1)} className="bg-gray-300 px-5 py-2 rounded">
          Batal
        </button>
      </div>
    </div>
  );
};

export default AddKategoriPage;
