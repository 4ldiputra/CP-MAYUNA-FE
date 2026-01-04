import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const Navbar = ({ activePage }) => {
  const navigate = useNavigate();
  const [cartCount, setCartCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Ambil cart count dari localStorage
  useEffect(() => {
    const updateCartCount = () => {
      const count = Number(localStorage.getItem("cart_count")) || 0;
      setCartCount(count);
    };

    updateCartCount();
    window.addEventListener("cartUpdated", updateCartCount);
    return () => window.removeEventListener("cartUpdated", updateCartCount);
  }, []);

  const getLinkClass = (page) =>
    page === activePage
      ? "text-[#B7A277] font-bold"
      : "text-gray-700 hover:text-[#B7A277] font-medium";

  const menuItems = [
    // { label: "Home", path: "/", key: "home" },
    { label: "Katalog", path: "/catalog", key: "catalog" },
    { label: "Riwayat Pembayaran", path: "/riwayat-pesanan", key: "riwayat-pesanan" },
    { label: "Lacak Pesanan", path: "/lacak-pesanan", key: "lacak-pesanan" },
    { label: "Profile", path: "/profile", key: "profile" },
  ];

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex justify-between items-center">
        {/* LOGO */}
        <img
          src="/logo.png"
          alt="Mayuna Logo"
          className="h-12 w-auto cursor-pointer"
          onClick={() => navigate("/")}
        />

        {/* DESKTOP MENU (hidden on mobile) */}
        <nav className="hidden sm:flex items-center space-x-6">
          {menuItems.map((item) => (
            <button
              key={item.key}
              onClick={() => {
                navigate(item.path);
                setMobileMenuOpen(false);
              }}
              className={getLinkClass(item.key)}
            >
              {item.label}
            </button>
          ))}

          {/* Keranjang - Desktop */}
          <button
            onClick={() => navigate("/cart")}
            className="relative text-gray-700 hover:text-[#B7A277]"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.8}
              stroke="currentColor"
              className="w-7 h-7"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.25 3h1.5l1.35 8.4a2.25 2.25 0 002.22 1.9h9.56a2.25 2.25 0 002.22-1.9l1.05-6.4H6"
              />
              <circle cx="9" cy="20" r="1" />
              <circle cx="17" cy="20" r="1" />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                {cartCount}
              </span>
            )}
          </button>
        </nav>

        {/* MOBILE MENU BUTTON */}
        <button
          className="sm:hidden text-gray-700"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {/* Hamburger Icon */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.8}
            stroke="currentColor"
            className="w-7 h-7"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
            />
          </svg>
        </button>
      </div>

      {/* MOBILE MENU DROPDOWN */}
      {mobileMenuOpen && (
        <div className="sm:hidden bg-white border-t border-gray-200 py-4 px-4">
          <div className="flex flex-col space-y-4">
            {menuItems.map((item) => (
              <button
                key={item.key}
                onClick={() => {
                  navigate(item.path);
                  setMobileMenuOpen(false);
                }}
                className={`text-left py-2 ${getLinkClass(item.key)}`}
              >
                {item.label}
              </button>
            ))}

            {/* Keranjang - Mobile */}
            <button
              onClick={() => {
                navigate("/cart");
                setMobileMenuOpen(false);
              }}
              className="relative text-left py-2 text-gray-700 hover:text-[#B7A277] font-medium flex items-center"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.8}
                stroke="currentColor"
                className="w-6 h-6 mr-2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 3h1.5l1.35 8.4a2.25 2.25 0 002.22 1.9h9.56a2.25 2.25 0 002.22-1.9l1.05-6.4H6"
                />
                <circle cx="9" cy="20" r="1" />
                <circle cx="17" cy="20" r="1" />
              </svg>
              Keranjang
              {cartCount > 0 && (
                <span className="ml-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;