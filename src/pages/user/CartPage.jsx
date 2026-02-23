// src/pages/CartPage.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import { cartService } from "../../services/cartService";

const CartPage = () => {
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [summary, setSummary] = useState({
    subtotal: 0,
    discount: 0,
    total: 0,
  });
  // ✅ State untuk catatan per item
  const [itemNotes, setItemNotes] = useState({});

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    setLoading(true);
    const result = await cartService.getCart();

    if (result.success) {
      const itemsWithPrice = result.data.items.map((item) => ({
        ...item,
        price_at_cart: item.price_at_cart || item.price,
        // ✅ Muat catatan dari backend jika tersedia
        note: item.note || "",
      }));

      setCartItems(itemsWithPrice);
      // ✅ Inisialisasi itemNotes dari data yang dimuat
      const initialNotes = {};
      itemsWithPrice.forEach((item) => {
        initialNotes[item.cart_id] = item.note;
      });
      setItemNotes(initialNotes);

      setSummary(result.data.summary || { subtotal: 0, discount: 0, total: 0 });

      const itemCount = itemsWithPrice.length;
      localStorage.setItem("cart_count", itemCount);
      window.dispatchEvent(new Event("cartUpdated"));
    } else {
      setCartItems([]);
      setSummary({ subtotal: 0, discount: 0, total: 0 });
      setItemNotes({});
      localStorage.setItem("cart_count", 0);
      window.dispatchEvent(new Event("cartUpdated"));
    }
    setLoading(false);
  };

  // ✅ Fungsi untuk menyimpan catatan
  const handleNoteChange = async (cartId, note) => {
    setItemNotes((prev) => ({ ...prev, [cartId]: note }));

    // Simpan ke backend via cartService
    try {
      const result = await cartService.updateCartNote(cartId, note);
      if (!result.success) {
        console.warn("Gagal menyimpan catatan:", result.message);
      }
    } catch (err) {
      console.error("Error saat menyimpan catatan:", err);
    }
  };

  const handleUpdateQuantity = async (cartId, currentQuantity, change) => {
    const newQuantity = currentQuantity + change;
    if (newQuantity < 1) {
      alert("Jumlah minimal 1");
      return;
    }

    setUpdating(true);
    const result = await cartService.updateCartItem(cartId, newQuantity);

    if (result.success) {
      await loadCart();
    } else {
      alert(result.message);
    }
    setUpdating(false);
  };

  const handleRemoveItem = async (cartId) => {
    if (!window.confirm("Yakin mau hapus item ini?")) {
      return;
    }

    setUpdating(true);
    const result = await cartService.removeCartItem(cartId);

    if (result.success) {
      const currentCount = Number(localStorage.getItem("cart_count")) || 0;
      if (currentCount > 0) {
        localStorage.setItem("cart_count", currentCount - 1);
        window.dispatchEvent(new Event("cartUpdated"));
      }
      await loadCart();
    } else {
      alert(result.message);
    }
    setUpdating(false);
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      alert("Keranjang kosong!");
      return;
    }

    const orderData = {
      items: cartItems.map((item) => ({
        product_id: item.product_id,
        product_name: item.product_name,
        quantity: item.quantity,
        price: item.price_at_cart,
        total: item.quantity * item.price_at_cart,
        image: item.image,
        description: item.description,
        specifications: item.specifications,
        // ✅ Sertakan catatan saat checkout
        note: itemNotes[item.cart_id] || "",
      })),
      summary: {
        subtotal: cartItems.reduce(
          (sum, item) => sum + item.quantity * item.price_at_cart,
          0
        ),
        discount: 0,
        total: cartItems.reduce(
          (sum, item) => sum + item.quantity * item.price_at_cart,
          0
        ),
      },
    };

    localStorage.setItem("currentOrder", JSON.stringify(orderData));
    navigate("/pembayaran-dp");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar activePage="cart" />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#B7A277]"></div>
            <p className="mt-4 text-gray-600">Loading keranjang...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar activePage="cart" />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#B7A277] mb-2 sm:mb-0">
            Keranjang
          </h1>
          <p className="text-lg sm:text-xl font-medium">
            {cartItems.length} Produk
          </p>
        </div>

        {cartItems.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🛒</div>
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">
              Keranjang Kosong
            </h2>
            <p className="text-gray-600 mb-6">
              Belum ada produk di keranjang Anda
            </p>
            <button
              onClick={() => navigate("/catalog")}
              className="px-6 py-3 bg-[#B7A277] text-white rounded-lg font-medium hover:bg-[#7A5D4C] transition-colors"
            >
              Mulai Belanja
            </button>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-4 sm:gap-8">
            <div className="lg:flex-1">
              <div className="hidden sm:flex justify-between pb-4 border-b border-gray-300 mb-4">
                <h2 className="font-semibold text-gray-700 w-1/2">
                  Produk Details
                </h2>
                <span className="font-semibold text-gray-700 text-center w-1/6">
                  Jumlah
                </span>
                <span className="font-semibold text-gray-700 text-right w-1/6">
                  Harga
                </span>
                <span className="font-semibold text-gray-700 text-right w-1/6">
                  Total
                </span>
              </div>

              <div className="sm:hidden flex justify-between pb-4 border-b border-gray-300 mb-4">
                <h2 className="font-semibold text-gray-700">Produk</h2>
                <span className="font-semibold text-gray-700">Total</span>
              </div>

              {cartItems.map((item) => (
                <div
                  key={item.cart_id}
                  className="flex flex-col sm:flex-row justify-between items-start py-4 border-b border-gray-200"
                >
                  <div className="flex items-center space-x-4 mb-4 sm:mb-0 w-full sm:w-1/2">
                    <img
                      src={`http://localhost:5000${item.image}`}
                      alt={item.product_name}
                      className="w-16 h-20 sm:w-20 sm:h-28 object-cover rounded-md"
                    />

                    <div>
                      <h3 className="font-medium">{item.product_name}</h3>

                      {/* ✅ Tampilkan Deskripsi */}
                      {item.description && (
                        <p className="text-xs text-gray-600 mt-1">
                          {item.description}
                        </p>
                      )}

                      {/* ✅ Tampilkan Spesifikasi */}
                      {item.specifications && (
                        <p className="text-xs text-gray-500 mt-1">
                          <span className="font-medium">Spesifikasi:</span>{" "}
                          {item.specifications}
                        </p>
                      )}

                      <p className="text-lg sm:text-xl font-bold mt-1">
                        Rp{parseFloat(item.price_at_cart || item.price).toLocaleString("id-ID")}
                      </p>
                      <button
                        onClick={() => handleRemoveItem(item.cart_id)}
                        disabled={updating}
                        className="text-red-600 text-sm hover:underline disabled:opacity-50"
                      >
                        Hapus
                      </button>

                      {/* ✅ TAMBAHKAN CATATAN DI SINI */}
                      <div className="mt-3 w-full">
                        <textarea
                          value={itemNotes[item.cart_id] || ""}
                          onChange={(e) =>
                            handleNoteChange(item.cart_id, e.target.value)
                          }
                          placeholder="Catatan (misal: warna, ukuran, dll)"
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#B7A277] resize-none"
                          rows="2"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-center space-x-2 mb-4 sm:mb-0 w-full sm:w-1/6">
                    <button
                      onClick={() =>
                        handleUpdateQuantity(item.cart_id, item.quantity, -1)
                      }
                      disabled={updating || item.quantity <= 1}
                      className="w-8 h-8 sm:w-8 sm:h-8 border border-gray-300 rounded flex items-center justify-center hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      -
                    </button>
                    <input
                      type="text"
                      value={item.quantity}
                      readOnly
                      className="w-8 sm:w-8 text-center border border-gray-300 rounded"
                    />
                    <button
                      onClick={() =>
                        handleUpdateQuantity(item.cart_id, item.quantity, +1)
                      }
                      disabled={updating}
                      className="w-8 h-8 sm:w-8 sm:h-8 border border-gray-300 rounded flex items-center justify-center hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right mb-4 sm:mb-0 w-full sm:w-1/6">
                    <p className="text-gray-700">
                      Rp{parseFloat(item.price_at_cart || item.price).toLocaleString("id-ID")}
                    </p>
                  </div>

                  <div className="text-right w-full sm:w-1/6">
                    <p className="text-gray-900 font-bold">
                      Rp{parseFloat(item.quantity * (item.price_at_cart || item.price)).toLocaleString("id-ID")}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:w-80 bg-white rounded-xl shadow-md p-4 sm:p-6 h-fit">
              <h2 className="text-xl font-bold text-[#B7A277] mb-6">
                Ringkasan Pesanan
              </h2>

              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-700">Subtotal</span>
                  <span className="font-bold">
                    Rp
                    {parseFloat(summary.subtotal || 0).toLocaleString("id-ID")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-700">Diskon</span>
                  <span className="font-bold text-green-600">
                    -Rp
                    {parseFloat(summary.discount || 0).toLocaleString("id-ID")}
                  </span>
                </div>
                <hr className="border-gray-300" />
                <div className="flex justify-between pt-4">
                  <span className="text-xl font-bold">Total</span>
                  <span className="text-xl font-bold text-[#B7A277]">
                    Rp{parseFloat(summary.total || 0).toLocaleString("id-ID")}
                  </span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={updating || cartItems.length === 0}
                className="w-full mt-6 py-3 bg-[#B7A277] text-white rounded-lg font-medium hover:bg-[#7A5D4C] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {updating ? "Processing..." : "Bayar"}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default CartPage;