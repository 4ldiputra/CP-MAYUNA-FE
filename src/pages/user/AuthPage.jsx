// src/pages/AuthPage.jsx
import React, { useState, useEffect } from "react";
import LoginForm from "../../components/auth/LoginForm";
import RegisterForm from "../../components/auth/RegisterForm";
import AuthToggle from "../../components/auth/AuthToggle";
import { useNavigate } from "react-router-dom";
import { authService } from "../../services/authService";

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const [registerData, setRegisterData] = useState({
    name: "",
    username: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: "user",
    address: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const navigate = useNavigate();

  // Redirect jika sudah login

  useEffect(() => {
    if (authService.isLoggedIn()) {
      navigate("/", { replace: true });
    }
  }, [navigate]);
  
  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginData({ ...loginData, [name]: value });
    setError("");
  };

  const handleRegisterChange = (e) => {
    const { name, value } = e.target;
    setRegisterData({ ...registerData, [name]: value });
    setError("");
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMessage("");

    if (!loginData.username || !loginData.password) {
      setError("Username dan password harus diisi!");
      setLoading(false);
      return;
    }

    try {
      console.log("🔄 Attempting login...", loginData.username);
      const result = await authService.login(loginData.username, loginData.password);

      if (result.success) {
        setSuccessMessage("Login berhasil! Mengalihkan...");
      } else {
        setError(result.message);
      }
    } catch (err) {
      console.error("❌ Login error:", err);
      setError("Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ REGISTER: TIDAK AUTO-LOGIN, LANGSUNG BALIK KE LOGIN
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMessage("");

    if (
      !registerData.name ||
      !registerData.username ||
      !registerData.email ||
      !registerData.password
    ) {
      setError("Semua field wajib diisi!");
      setLoading(false);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(registerData.email)) {
      setError("Format email tidak valid!");
      setLoading(false);
      return;
    }

    if (registerData.password !== registerData.confirmPassword) {
      setError("Password dan konfirmasi password tidak cocok!");
      setLoading(false);
      return;
    }

    if (registerData.password.length < 6) {
      setError("Password minimal 6 karakter!");
      setLoading(false);
      return;
    }

    try {
      console.log("🔄 Attempting register...", registerData.username);
      const result = await authService.register(registerData);

      if (result.success) {
        // ✅ Clear semua session (karena tidak auto-login)
        localStorage.removeItem("user");
        localStorage.removeItem("userId");
        localStorage.removeItem("role_id");
        localStorage.removeItem("isAdmin");
        localStorage.removeItem("isLoggedIn");

        setSuccessMessage("Registrasi berhasil! Silakan login.");
        
        // ✅ Kembali ke form login setelah 1.5 detik
        setTimeout(() => {
          setIsLogin(true);
          setSuccessMessage("");
          // Reset form register
          setRegisterData({
            name: "",
            username: "",
            email: "",
            phone: "",
            password: "",
            confirmPassword: "",
            role: "user",
            address: "",
          });
          // Reset form login juga
          setLoginData({ username: "", password: "" });
        }, 1500);
      } else {
        setError(result.message);
      }
    } catch (err) {
      console.error("❌ Register error:", err);
      setError("Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-4">
      <div className="bg-white rounded-3xl shadow-lg overflow-hidden w-full max-w-6xl flex flex-col md:flex-row">
        {/* FORM SECTION */}
        <div className="p-8 md:p-12 w-full md:w-1/2 flex flex-col justify-center">
          <div className="mb-6">
            <img src="/logo.png" alt="Mayuna Logo" className="h-20 w-auto" />
          </div>

          <h1 className="text-xl md:text-2xl font-semibold text-[#B7A277] mb-2">
            {isLogin ? "Masuk Akunmu Sekarang" : "Daftar Akunmu Sekarang"}
          </h1>
          <p className="text-sm text-gray-600 mb-8">
            Dapatkan diskon dan promo spesial!
          </p>

          {/* ERROR */}
          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg animate-shake">
              <strong>⚠️ Error:</strong> {error}
            </div>
          )}

          {/* SUCCESS */}
          {successMessage && (
            <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg">
              <strong>✅ Success:</strong> {successMessage}
            </div>
          )}

          {/* LOADING */}
          {loading && (
            <div className="mb-4 p-3 bg-blue-100 border-blue-400 text-blue-700 rounded-lg flex items-center">
              <span className="animate-spin mr-3">🔄</span> Processing...
            </div>
          )}

          {/* FORM */}
          {isLogin ? (
            <LoginForm
              formData={loginData}
              onChange={handleLoginChange}
              onSubmit={handleLoginSubmit}
              loading={loading}
            />
          ) : (
            <RegisterForm
              formData={registerData}
              onChange={handleRegisterChange}
              onSubmit={handleRegisterSubmit}
              loading={loading}
            />
          )}

          <AuthToggle
            isLogin={isLogin}
            onToggle={() => {
              setIsLogin(!isLogin);
              setError("");
              setSuccessMessage("");
            }}
          />
        </div>

        {/* IMAGE SECTION */}
        <div className="w-full md:w-1/2 bg-white relative">
          <img
            src="/login.png"
            alt="Ilustrasi Keluarga"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  );
};

export default AuthPage;