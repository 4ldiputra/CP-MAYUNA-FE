import React, { useState } from "react";
import api from "../../../api/axios";
import { useNavigate } from "react-router-dom";

export default function AddUserPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});

  const validate = () => {
    let newErrors = {};

    // VALIDASI NAMA
    if (form.name.trim().length < 3) {
      newErrors.name = "Nama minimal 3 karakter";
    }

    // VALIDASI EMAIL
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Format email tidak valid";
    }

    // VALIDASI NOMOR HP (backend hanya menerima angka dan 10–15 digit)
    if (!/^[0-9]{10,15}$/.test(form.phone)) {
      newErrors.phone = "Nomor handphone harus 10–15 digit angka";
    }

    // VALIDASI ALAMAT (optional tapi kalau diisi minimal 5 huruf)
    if (form.address.trim() && form.address.trim().length < 5) {
      newErrors.address = "Alamat minimal 5 karakter";
    }

    // VALIDASI PASSWORD
    let passwordErrors = [];

    if (form.password.length < 6) {
      passwordErrors.push("Minimal 6 karakter");
    }
    if (!/[A-Z]/.test(form.password)) {
      passwordErrors.push("Harus mengandung huruf besar");
    }
    if (!/[0-9]/.test(form.password)) {
      passwordErrors.push("Harus mengandung angka");
    }

    if (passwordErrors.length > 0) {
      newErrors.password = passwordErrors.join(", ");
    }

    if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = "Konfirmasi password tidak sama";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const body = {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      };

      const res = await api.post("/auth/user", body);

      if (res.data.success) {
        alert("User berhasil ditambahkan!");
        navigate("/admin/data/user");
      } else {
        alert(res.data.message);
      }
    } catch (err) {
      console.error(err);
      alert("Gagal menambah user");
    }
  };

  return (
    <div className="p-6 max-w-xl">
      <h1 className="text-3xl font-bold mb-6">Tambah User</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Nama User"
          className="w-full border p-2 rounded"
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
        {errors.name && <p className="text-red-600 text-sm">{errors.name}</p>}

        <input
          type="email"
          placeholder="Email"
          className="w-full border p-2 rounded"
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
        {errors.email && <p className="text-red-600 text-sm">{errors.email}</p>}

        <input
          type="text"
          placeholder="Nomor Telepon"
          className="w-full border p-2 rounded"
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          required
        />
        {errors.phone && <p className="text-red-600 text-sm">{errors.phone}</p>}

        <input
          type="text"
          placeholder="Alamat (optional)"
          className="w-full border p-2 rounded"
          onChange={(e) => setForm({ ...form, address: e.target.value })}
        />
        {errors.address && <p className="text-red-600 text-sm">{errors.address}</p>}

        <input
          type="password"
          placeholder="Password"
          className="w-full border p-2 rounded"
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
        {errors.password && <p className="text-red-600 text-sm">{errors.password}</p>}

        <input
          type="password"
          placeholder="Konfirmasi Password"
          className="w-full border p-2 rounded"
          onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
          required
        />
        {errors.confirmPassword && (
          <p className="text-red-600 text-sm">{errors.confirmPassword}</p>
        )}

        <button className="bg-black text-white px-4 py-2 rounded">Simpan</button>
      </form>
    </div>
  );
}
