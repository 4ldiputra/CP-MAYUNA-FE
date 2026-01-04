// src/components/auth/LoginForm.jsx
import React, { useState } from 'react';

const LoginForm = ({ formData, onChange, onSubmit, loading }) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {/* Username Field */}
      <div className="relative">
        <label 
          htmlFor="username" 
          className="absolute left-3 top-2 text-xs text-[#B7A277] pointer-events-none"
        >
          Username
        </label>
        <input
          type="text"
          id="username"
          name="username"
          value={formData.username}
          onChange={onChange}
          className="w-full px-3 pt-6 pb-2 border border-[#B7A277] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B6E5A] focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
          required
          disabled={loading}
        />
      </div>
      
      {/* Password Field with Toggle */}
      <div className="relative">
        <label 
          htmlFor="password" 
          className="absolute left-3 top-2 text-xs text-[#B7A277] pointer-events-none"
        >
          Kata Sandi
        </label>
        <input
          type={showPassword ? "text" : "password"}
          id="password"
          name="password"
          value={formData.password}
          onChange={onChange}
          className="w-full px-3 pt-6 pb-2 pr-10 border border-[#B7A277] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B6E5A] focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
          required
          disabled={loading}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#B7A277] hover:text-[#7A5D4C] focus:outline-none"
          aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
        >
          {showPassword ? (
            // 👁️ (mata terbuka)
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          ) : (
            // 👁️‍🗨️ (mata tertutup)
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 010-4C3.732 4.057 7.523 1 12 1c4.478 0 8.268 2.943 9.543 7a10.05 10.05 0 010 4c-1.275 4.057-5.065 7-9.543 7zm-2.55-7a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
            </svg>
          )}
        </button>
      </div>
      
      {/* Forgot Password Link */}
      <div className="text-right">
        <a href="#" className="text-xs text-[#B7A277] hover:underline">
          Lupa Kata Sandi?
        </a>
      </div>
      
      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className={`w-full py-2 rounded-lg font-medium transition-colors ${
          loading
            ? 'bg-gray-400 cursor-not-allowed text-white'
            : 'bg-[#B7A277] text-white hover:bg-[#7A5D4C]'
        }`}
      >
        {loading ? (
          <span className="flex items-center justify-center">
            <svg
              className="animate-spin h-5 w-5 mr-2"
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
            Masuk...
          </span>
        ) : (
          'Masuk'
        )}
      </button>
    </form>
  );
};

export default LoginForm;