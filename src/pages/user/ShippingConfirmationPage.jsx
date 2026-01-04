// src/pages/user/ShippingConfirmationPage.jsx
import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api/axios";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

const ShippingConfirmationPage = () => {
  const navigate = useNavigate();
  const { orderId } = useParams();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    postal_code: "",
    full_address: "",
  });

  const [provinces, setProvinces] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedProvinceId, setSelectedProvinceId] = useState("");
  const [selectedCityId, setSelectedCityId] = useState("");

  useEffect(() => {
    if (!orderId) {
      alert("Order ID tidak ditemukan.");
      navigate("/riwayat-pesanan");
      return;
    }
    fetchOrderData();
  }, [orderId]);

  useEffect(() => {
    fetchProvinces();
  }, []);

  const fetchOrderData = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/products/order/${orderId}`);
      if (res.data.success) {
        const userData = res.data.data.user;
        setFormData((prev) => ({
          ...prev,
          name: userData?.name || "",
          phone: userData?.phone || "",
        }));
      }
    } catch (err) {
      console.error("Error fetching order ", err);
      alert("Gagal memuat data pesanan.");
    } finally {
      setLoading(false);
    }
  };

  const fetchProvinces = async () => {
    try {
      const res = await api.get("/address/provinces"); // ✅ Perbaiki path
      if (res.data.success) {
        setProvinces(res.data.data);
      }
    } catch (err) {
      console.error("Error fetching provinces:", err);
    }
  };

  const fetchCitiesByProvince = async (provinceId) => {
    if (!provinceId) {
      setCities([]);
      return;
    }
    try {
      const res = await api.get(`/address/cities/${provinceId}`); // ✅ Perbaiki path
      if (res.data.success) {
        setCities(res.data.data);
      }
    } catch (err) {
      console.error("Error fetching cities:", err);
      setCities([]);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleProvinceChange = (e) => {
    const provinceId = e.target.value;
    setSelectedProvinceId(provinceId);
    setSelectedCityId("");
    setCities([]);
    if (provinceId) {
      fetchCitiesByProvince(provinceId);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const userId = localStorage.getItem("userId");
    if (!userId) {
      alert("Silakan login terlebih dahulu!");
      navigate("/login");
      setSubmitting(false);
      return;
    }

    if (!selectedProvinceId || !selectedCityId) {
      alert("Silakan pilih Provinsi dan Kabupaten/Kota.");
      setSubmitting(false);
      return;
    }

    const payload = {
      name: formData.name,
      phone: formData.phone,
      city_id: parseInt(selectedCityId),
      province_id: parseInt(selectedProvinceId),
      postal_code: formData.postal_code,
      full_address: formData.full_address,
      is_default: 1,
    };

    try {
      const res = await api.post("/address/", payload, {
        headers: {
          user_id: userId,
        },
      });

      if (res.data.success) {
        alert("Alamat pengiriman berhasil disimpan!");
        navigate("/riwayat-pesanan");
      } else {
        alert(res.data.message || "Gagal menyimpan alamat");
      }
    } catch (err) {
      console.error("Error submitting address:", err);
      if (err.response) {
        alert(`Error ${err.response.status}: ${err.response.data.message || "Terjadi kesalahan"}`);
      } else {
        alert("Terjadi kesalahan saat menyimpan alamat. Periksa koneksi Anda.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar activePage="shipping" />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#B7A277]"></div>
            <p className="mt-4 text-gray-600">Memuat data...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <>
      <Navbar activePage="shipping" />
      <div className="px-6 py-8 mt-4">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h1 className="text-2xl font-bold text-[#5C4D33] mb-2">
              Konfirmasi Alamat Pengiriman
            </h1>
            <p className="text-sm text-[#5C4D33] mb-6">
              Silakan isi alamat pengiriman untuk pesanan Anda.
            </p>

            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Nama</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B6E5A] focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Nomor HP</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B6E5A] focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Provinsi</label>
                  <select
                    value={selectedProvinceId}
                    onChange={handleProvinceChange}
                    required
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B6E5A] focus:border-transparent"
                  >
                    <option value="">Pilih Provinsi</option>
                    {provinces.map((prov) => (
                      <option key={prov.id} value={prov.id}>
                        {prov.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Kabupaten/Kota</label>
                  <select
                    value={selectedCityId}
                    onChange={(e) => setSelectedCityId(e.target.value)}
                    disabled={!selectedProvinceId}
                    required
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B6E5A] focus:border-transparent"
                  >
                    <option value="">Pilih Kabupaten/Kota</option>
                    {cities.map((city) => (
                      <option key={city.id} value={city.id}>
                        {city.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-2">Kode Pos</label>
                  <input
                    type="text"
                    name="postal_code"
                    value={formData.postal_code}
                    onChange={handleChange}
                    required
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B6E5A] focus:border-transparent"
                  />
                </div>
              </div>

              <div className="mt-6">
                <label className="block text-sm font-medium mb-2">Alamat Lengkap</label>
                <textarea
                  name="full_address"
                  value={formData.full_address}
                  onChange={handleChange}
                  rows="4"
                  required
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B6E5A] focus:border-transparent"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={`w-full mt-6 py-3 rounded-lg font-medium transition ${
                  submitting
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-[#B7A277] text-white hover:bg-[#A9946A]"
                }`}
              >
                {submitting ? "Menyimpan..." : "Simpan Alamat"}
              </button>
            </form>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default ShippingConfirmationPage;