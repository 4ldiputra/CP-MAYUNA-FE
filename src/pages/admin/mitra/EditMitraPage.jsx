import React, { useEffect, useState } from "react";
import api from "../../../api/axios";
import { useParams, useNavigate } from "react-router-dom";

export default function EditMitraPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: ""
  });

  const fetchDetail = async () => {
    try {
      const res = await api.get(`/auth/mitra/${id}`);
      if (res.data.success) {
        setForm(res.data.data);
      }
    } catch (err) {
      console.error("Gagal load mitra:", err);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.put(`/auth/mitra/${id}`, form);  // FIX ROUTE
      alert("Data mitra berhasil diperbarui");
      navigate("/admin/data/mitra");
    } catch (err) {
      console.error(err);
      alert("Gagal update mitra");
    }
  };

  return (
    <div className="p-6 max-w-lg">
      <h1 className="text-3xl font-bold mb-6">Edit Mitra</h1>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <input
          className="border p-3 rounded w-full"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />

        <input
          className="border p-3 rounded w-full"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />

        <input
          className="border p-3 rounded w-full"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />

        <button className="px-6 py-3 bg-black text-white rounded">
          Simpan
        </button>
      </form>
    </div>
  );
}
