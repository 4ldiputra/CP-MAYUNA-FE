// src/pages/admin/data/DataUserPage.jsx
import React, { useEffect, useState, useMemo } from "react";
import api from "../../../api/axios";
import { useNavigate } from "react-router-dom";

export default function DataUserPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  // ==========================
  // FETCH USER
  // ==========================
  const fetchUser = async () => {
    try {
      const res = await api.get("/auth/user");
      if (res.data?.success) {
        setUsers(res.data.data);
      }
    } catch (error) {
      console.error("Gagal memuat data user:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  // ==========================
  // HANDLE DELETE
  // ==========================
  const handleDelete = async (id, name) => {
    if (!window.confirm(`Yakin ingin menghapus user "${name}"?`)) return;
    try {
      await api.delete(`/auth/user/${id}`);
      fetchUser();
    } catch (error) {
      alert("Gagal menghapus user. Silakan coba lagi.");
      console.error("Error saat hapus user:", error);
    }
  };

  // ==========================
  // SEARCH LOGIC
  // ==========================
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      return (
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (u.address || "").toLowerCase().includes(searchTerm.toLowerCase())
      );
    });
  }, [users, searchTerm]);

  // ==========================
  // RENDER
  // ==========================
  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Data User</h1>
        <button
          onClick={() => navigate("/admin/data/user/add")}
          className="bg-black text-white px-4 py-2 rounded-md hover:bg-gray-800 transition"
        >
          + Tambah User
        </button>
      </div>

      {/* 🔍 Input Pencarian */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Cari nama, email, atau alamat..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#C7B08A]"
        />
      </div>

      {/* Tabel */}
      {loading ? (
        <div className="text-center py-10 text-gray-500">Memuat data user...</div>
      ) : (
        <div className="overflow-x-auto bg-white rounded-lg shadow-sm border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nama
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Telepon
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Alamat
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {filteredUsers.length > 0 ? (
                filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {u.name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{u.email}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{u.phone || "—"}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{u.address || "—"}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex gap-2">
                        <button
                          onClick={() => navigate(`/admin/data/user/edit/${u.id}`)}
                          className="px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded-md hover:bg-blue-700 transition"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(u.id, u.name)}
                          className="px-3 py-1 bg-red-600 text-white text-xs font-medium rounded-md hover:bg-red-700 transition"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-sm text-gray-500">
                    Tidak ada user yang ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}