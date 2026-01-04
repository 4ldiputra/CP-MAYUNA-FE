// src/pages/AppPage.jsx
import React from 'react';

const AppPage = () => {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-800">Selamat Datang!</h1>
        <p className="text-gray-600 mt-2">Ini adalah halaman utama aplikasi Anda.</p>
        {/* Anda bisa menambahkan komponen lain di sini nantinya */}
      </div>
    </div>
  );
};

export default AppPage;