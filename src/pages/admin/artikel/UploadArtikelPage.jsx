import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../../api/axios";

export default function UploadArtikelPage() {
  const [image, setImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleUpload = async () => {
    if (!image) {
      alert("Gambar wajib diupload!");
      return;
    }

    const formData = new FormData();
    formData.append("image", image);

    setIsLoading(true);
    try {
      // ✅ Tetap pakai endpoint /articles/upload seperti awal
      await api.post("/articles/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert("Artikel berhasil diupload!");
      navigate("/admin/articles");
    } catch (err) {
      console.error("Upload gagal", err);
      alert("Gagal upload artikel!");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Upload Artikel</h1>
        <button
          onClick={() => navigate("/admin/articles")}
          className="text-sm text-gray-600 hover:text-gray-800 underline"
        >
          ← Kembali ke Daftar
        </button>
      </div>

      <div className="bg-white p-6 rounded-lg shadow border border-gray-200 text-center">
        {/* Preview Gambar */}
        {image ? (
          <div className="mb-6">
            <img
              src={URL.createObjectURL(image)}
              alt="Preview"
              className="w-full max-w-xs h-48 object-cover rounded-lg mx-auto border border-gray-200"
            />
            <button
              type="button"
              onClick={() => setImage(null)}
              className="mt-3 text-sm text-red-500 hover:underline"
            >
              Hapus gambar
            </button>
          </div>
        ) : (
          <div className="mb-6 text-gray-500">Belum ada gambar dipilih</div>
        )}

        {/* Input File */}
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files?.[0] || null)}
          className="mb-6 block mx-auto"
        />

        {/* Tombol Upload */}
        <button
          onClick={handleUpload}
          disabled={isLoading}
          className={`px-6 py-2.5 rounded-lg font-medium text-white ${
            isLoading
              ? "bg-[#C7B08A]/70 cursor-not-allowed"
              : "bg-[#C7B08A] hover:bg-[#b49b75]"
          }`}
        >
          {isLoading ? "Mengupload..." : "Upload Artikel"}
        </button>
      </div>
    </div>
  );
}