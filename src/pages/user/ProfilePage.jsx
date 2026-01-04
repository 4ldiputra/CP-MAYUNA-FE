// src/pages/ProfilePage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from "../../components/Navbar";
import { authService } from '../../services/authService';

const ProfilePage = () => {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false); // 👈 mode edit
  const [editData, setEditData] = useState({}); // 👈 data sementara saat edit

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setLoading(true);
    
    const result = await authService.getProfile();
    
    if (result.success) {
      setUser(result.data.user);
      setEditData(result.data.user); // inisialisasi editData
    } else {
      const localUser = authService.getCurrentUser();
      if (localUser) {
        setUser(localUser);
        setEditData(localUser);
      } else {
        authService.logout();
      }
    }
    
    setLoading(false);
  };

  const handleLogout = () => {
    if (window.confirm('Yakin mau logout?')) {
      authService.logout();
    }
  };

  // Handle edit mode
  const handleEditClick = () => {
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditData(user); // kembalikan ke data asli
  };

  const handleSaveEdit = async () => {
    setLoading(true);

    try {
      const result = await authService.updateProfile(editData);

      if (result.success) {
        // Update state user
        setUser(result.data.user);
        // Update editData juga biar tidak kosong
        setEditData(result.data.user);
        setIsEditing(false);
        alert("Profile berhasil diperbarui!");
      } else {
        alert("Gagal update profile: " + (result.message || "Coba lagi nanti"));
      }
    } catch (error) {
      alert("Error: " + (error.message || "Gagal update profile"));
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditData(prev => ({ ...prev, [name]: value }));
  };

  // Loading state
  if (loading && !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <svg
            className="animate-spin h-12 w-12 mx-auto text-[#B7A277]"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Failed to load profile</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2 bg-[#B7A277] text-white rounded-lg hover:bg-[#7A5D4C] transition"
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  // Get user initials for avatar
  const getInitials = (name) => {
    if (!name) return '?';
    const names = name.split(' ');
    if (names.length >= 2) {
      return names[0][0] + names[1][0];
    }
    return names[0][0];
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Gunakan komponen Navbar dengan activePage */}
      <Navbar activePage="profile" />

      {/* Main Content - Full Width */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-6">
          Pengaturan Akun
        </h1>

        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="flex flex-col sm:flex-row">
            {/* Sidebar */}
            <div className={`w-full sm:w-64 border-r border-gray-200 p-6 ${sidebarOpen ? 'block' : 'hidden sm:block'}`}>
              <div className="space-y-4">
                <button className="w-full text-left px-4 py-2 bg-[#EDE4D5] text-[#B7A277] rounded-full font-medium">
                  Akunku
                </button>
                <button className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">
                  Keamanan
                </button>
                <button className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">
                  Notifikasi
                </button>
                <button className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">
                  Pembayaran
                </button>
                <button 
                  onClick={() => navigate('/cart')}
                  className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                >
                  Keranjang
                </button>
                <button 
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg font-medium"
                >
                  Keluar
                </button>
              </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 p-4 sm:p-8">
              <h2 className="text-xl font-semibold text-gray-800 mb-6">Akunku</h2>

              {/* User Info Card */}
              <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6 mb-8 flex flex-col sm:flex-row items-center justify-between">
                <div className="flex items-center space-x-4 mb-4 sm:mb-0">
                  <div className="w-16 h-16 bg-[#B7A277] rounded-full flex items-center justify-center text-2xl font-bold text-white">
                    {user.profile_image ? (
                      <img 
                        src={user.profile_image} 
                        alt={user.name}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      getInitials(user.name)
                    )}
                  </div>
                  <div>
                    <h3 className="text-xl font-medium">{user.name || 'User'}</h3>
                    <p className="text-gray-600 capitalize">
                      {user.role === 'user' ? 'Pembeli' : user.role}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={handleEditClick}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Edit
                </button>
              </div>

              {/* Personal Info */}
              <h2 className="text-xl font-semibold text-gray-800 mb-6">
                Informasi Pribadi
              </h2>

              <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {isEditing ? (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">
                          Nama Awalan
                        </label>
                        <input
                          type="text"
                          name="first_name"
                          value={editData.first_name || ''}
                          onChange={handleChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#B7A277] focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">
                          Nama Akhiran
                        </label>
                        <input
                          type="text"
                          name="last_name"
                          value={editData.last_name || ''}
                          onChange={handleChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#B7A277] focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">
                          Username
                        </label>
                        <input
                          type="text"
                          name="username"
                          value={editData.username || ''}
                          onChange={handleChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#B7A277] focus:border-transparent"
                          disabled
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">
                          Email
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={editData.email || ''}
                          onChange={handleChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#B7A277] focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">
                          No. Telepon
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={editData.phone || ''}
                          onChange={handleChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#B7A277] focus:border-transparent"
                          pattern="[0-9]*"
                          minLength="10"
                          maxLength="13"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">
                          Alamat
                        </label>
                        <textarea
                          name="address"
                          value={editData.address || ''}
                          onChange={handleChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#B7A277] focus:border-transparent"
                          rows="3"
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">
                          Nama Awalan
                        </label>
                        <p className="text-xl font-medium">
                          {user.first_name || user.name?.split(' ')[0] || '-'}
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">
                          Nama Akhiran
                        </label>
                        <p className="text-xl font-medium">
                          {user.last_name || user.name?.split(' ').slice(1).join(' ') || '-'}
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">
                          Username
                        </label>
                        <p className="text-xl font-medium">
                          {user.username || '-'}
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">
                          Email
                        </label>
                        <p className="text-xl font-medium">
                          {user.email || '-'}
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">
                          No. Telepon
                        </label>
                        <p className="text-xl font-medium">
                          {user.phone || '-'}
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">
                          Alamat
                        </label>
                        <p className="text-xl font-medium">
                          {user.address || '-'}
                        </p>
                      </div>
                    </>
                  )}
                </div>

                {isEditing ? (
                  <div className="mt-6 flex space-x-3">
                    <button 
                      onClick={handleSaveEdit}
                      className="px-4 py-2 bg-[#B7A277] text-white rounded-lg hover:bg-[#7A5D4C] transition"
                    >
                      Simpan
                    </button>
                    <button 
                      onClick={handleCancelEdit}
                      className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                    >
                      Batal
                    </button>
                  </div>
                ) : (
                  <div className="mt-6 flex justify-end">
                    <button 
                      onClick={handleEditClick}
                      className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                    >
                      Edit
                    </button>
                  </div>
                )}
              </div>

              {/* Account Info (Bonus) */}
              <div className="mt-6 bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h3 className="text-sm font-semibold text-gray-500 mb-3">
                  INFORMASI AKUN
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-gray-500">User ID:</span>{' '}
                    <span className="font-medium">{user.id}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Role:</span>{' '}
                    <span className="font-medium capitalize">{user.role}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Terdaftar:</span>{' '}
                    <span className="font-medium">
                      {user.created_at 
                        ? new Date(user.created_at).toLocaleDateString('id-ID')
                        : '-'
                      }
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Update Terakhir:</span>{' '}
                    <span className="font-medium">
                      {user.updated_at 
                        ? new Date(user.updated_at).toLocaleDateString('id-ID')
                        : '-'
                      }
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProfilePage;