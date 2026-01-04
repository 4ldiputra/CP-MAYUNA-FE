// src/components/SuggestionForm.jsx
import React, { useState } from "react";
import api from "../api/axios";

export default function SuggestionForm() {
  const [suggestionText, setSuggestionText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  // Fungsi untuk mendeteksi tipe user (user biasa atau mitra)
  const getUserType = () => {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    const roleId = localStorage.getItem("role_id");

    if (!isLoggedIn || !roleId) {
      return "guest"; // Jika tidak login, dianggap tamu
    }

    // Role ID 2 adalah mitra, selain itu adalah user biasa
    return roleId === "2" ? "distributor" : "customer";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!suggestionText.trim()) {
      setMessage("Silakan tuliskan saran Anda.");
      return;
    }

    setIsSubmitting(true);
    setMessage("");

    try {
      const userType = getUserType();

      const response = await api.post("/suggestions", {
        suggestion_text: suggestionText,
        user_type: userType,
      });

      if (response.data.success) {
        setMessage("Saran Anda berhasil dikirim! Terima kasih.");
        setSuggestionText(""); // Kosongkan form setelah berhasil
      } else {
        setMessage(response.data.message || "Gagal mengirim saran.");
      }
    } catch (error) {
      console.error("Error submitting suggestion:", error);
      setMessage("Terjadi kesalahan saat mengirim saran. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#E9E0D2] py-8 px-6 rounded-t-3xl mt-8">
      <h2 className="text-xl font-bold text-center mb-4">
        Punya saran atau ide? Yuk, kasih tahu kami!
      </h2>
      <form onSubmit={handleSubmit} className="max-w-lg mx-auto">
        <div className="flex gap-2">
          <input
            type="text"
            value={suggestionText}
            onChange={(e) => setSuggestionText(e.target.value)}
            placeholder="Tulis saran atau ide Anda di sini..."
            className="flex-1 px-4 py-2 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#B7A277]"
            disabled={isSubmitting}
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className={`px-6 py-2 rounded-full font-medium transition ${
              isSubmitting
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-[#B7A277] text-white hover:bg-[#A9946A]"
            }`}
          >
            {isSubmitting ? "Mengirim..." : "Kirim"}
          </button>
        </div>
        {message && (
          <p
            className={`mt-2 text-sm ${
              message.includes("berhasil") ? "text-green-600" : "text-red-600"
            }`}
          >
            {message}
          </p>
        )}
      </form>
    </div>
  );
}