// src/pages/admin/EditUserPage.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../../api/axios";

export default function EditUserPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);

  // State form: tambahkan newPassword dan confirmPassword
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    newPassword: "",     // 👈 Field baru untuk password baru
    confirmPassword: ""  // 👈 Field baru untuk konfirmasi password
  });

  // State untuk pesan error
  const [error, setError] = useState("");

  const fetchDetail = async () => {
    try {
      const res = await api.get(`/auth/user/${id}`);
      if (res.data.success) {
        setForm(prev => ({
          ...prev,
          name: res.data.data.name || "",
          email: res.data.data.email || "",
          phone: res.data.data.phone || "",
          address: res.data.data.address || "",
          // Jangan isi password lama ke form untuk alasan keamanan
        }));
      }
    } catch (err) {
      console.error("Gagal load user:", err);
      setError("Gagal memuat data user.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Reset error
    setError("");

    // Validasi: jika ada password baru, pastikan konfirmasinya cocok
    if (form.newPassword && form.newPassword !== form.confirmPassword) {
      setError("Password baru dan konfirmasi password tidak cocok.");
      return;
    }

    try {
      // Siapkan data yang akan dikirim
      const payload = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        address: form.address,
      };

      // Hanya kirim password jika user mengisi field newPassword
      if (form.newPassword) {
        payload.password = form.newPassword;
      }

      // Kirim request PUT ke backend
      await api.put(`/auth/user/${id}`, payload);

      alert("Data user berhasil diperbarui");
      navigate("/admin/data/user"); // Kembali ke halaman daftar user

    } catch (err) {
      console.error(err);
      setError("Gagal update user. Silakan coba lagi.");
    }
  };

  if (loading) {
    return <p className="p-6">Memuat data...</p>;
  }

  return (
    <div className="p-6 max-w-lg">
      <h1 className="text-3xl font-bold mb-6">Edit User</h1>

      {/* Pesan Error */}
      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
          {error}
        </div>
      )}

      <form className="space-y-6" onSubmit={handleSubmit}>
        {/* Nama */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            Nama Lengkap
          </label>
          <input
            id="name"
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Masukkan nama lengkap"
            className="border border-gray-300 p-3 rounded w-full focus:ring-2 focus:ring-[#C7B08A] focus:border-transparent"
            required
          />
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Masukkan email"
            className="border border-gray-300 p-3 rounded w-full focus:ring-2 focus:ring-[#C7B08A] focus:border-transparent"
            required
          />
        </div>

        {/* Telepon */}
        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
            Nomor Telepon
          </label>
          <input
            id="phone"
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="Contoh: 081234567890"
            className="border border-gray-300 p-3 rounded w-full focus:ring-2 focus:ring-[#C7B08A] focus:border-transparent"
            required
          />
        </div>

        {/* Alamat */}
        <div>
          <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
            Alamat
          </label>
          <input
            id="address"
            type="text"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="Masukkan alamat lengkap"
            className="border border-gray-300 p-3 rounded w-full focus:ring-2 focus:ring-[#C7B08A] focus:border-transparent"
            required
          />
        </div>

        {/* Password Baru */}
        <div>
          <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-1">
            Password Baru (Opsional)
          </label>
          <input
            id="newPassword"
            type="password"
            value={form.newPassword}
            onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
            placeholder="Isi hanya jika ingin mengganti password"
            className="border border-gray-300 p-3 rounded w-full focus:ring-2 focus:ring-[#C7B08A] focus:border-transparent"
          />
        </div>

        {/* Konfirmasi Password */}
        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
            Konfirmasi Password Baru
          </label>
          <input
            id="confirmPassword"
            type="password"
            value={form.confirmPassword}
            onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
            placeholder="Ulangi password baru"
            className="border border-gray-300 p-3 rounded w-full focus:ring-2 focus:ring-[#C7B08A] focus:border-transparent"
          />
        </div>

        {/* Tombol Simpan */}
        <button
          type="submit"
          className="px-6 py-3 bg-black text-white rounded hover:bg-gray-800 transition-colors w-full sm:w-auto"
        >
          Simpan Perubahan
        </button>
      </form>
    </div>
  );
}