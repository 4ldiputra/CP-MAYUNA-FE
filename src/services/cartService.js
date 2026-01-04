// src/services/cartService.js
import axiosInstance from "../api/axios";

export const cartService = {

  // =========================================
  // GET CART
  // =========================================
  getCart: async () => {
    try {
      const userId = localStorage.getItem("userId");
      if (!userId) {
        console.warn("⚠️ User ID tidak ditemukan di localStorage.");
        return {
          success: false,
          data: { items: [], summary: { subtotal: 0, discount: 0, total: 0 } }
        };
      }

      const res = await axiosInstance.get("/auth/cart", {
        headers: { user_id: userId }
      });

      return {
        success: true,
        data: {
          items: res.data?.items || [],
          summary: res.data?.summary || { subtotal: 0, discount: 0, total: 0 }
        }
      };

    } catch (err) {
      console.error("❌ Get Cart Error:", err.response?.data || err.message);
      return {
        success: false,
        data: { items: [], summary: { subtotal: 0, discount: 0, total: 0 } }
      };
    }
  },


  // =========================================
  // ADD TO CART — ✅ TERIMA & KIRIM HARGA
  // =========================================
  addToCart: async (productId, quantity = 1, price = null) => {
    try {
      const userId = localStorage.getItem("userId");
      if (!userId) {
        console.warn("⚠️ User belum login.");
        return {
          success: false,
          message: "Silakan login terlebih dahulu"
        };
      }

      const payload = { product_id: productId, quantity };
      
      // ✅ Jika harga dikirim (dari KatalogPage), sertakan
      if (price !== null) {
        payload.price = price;
      }

      const res = await axiosInstance.post(
        "/auth/cart/add",
        payload,
        { headers: { user_id: userId } }
      );

      return {
        success: true,
        message: res.data?.message || "Produk berhasil ditambahkan ke keranjang!"
      };

    } catch (error) {
      const message = error.response?.data?.message || "Gagal menambah produk ke keranjang";
      console.error("❌ Add Cart Error:", message);
      return {
        success: false,
        message
      };
    }
  },


  // =========================================
  // UPDATE CART ITEM
  // =========================================
  updateCartItem: async (cartId, quantity) => {
    try {
      const userId = localStorage.getItem("userId");
      if (!userId) throw new Error("User ID not found");

      const res = await axiosInstance.put(
        `/auth/cart/update/${cartId}`,
        { quantity },
        { headers: { user_id: userId } }
      );

      return {
        success: true,
        message: res.data?.message || "Jumlah produk berhasil diperbarui"
      };

    } catch (err) {
      const message = err.response?.data?.message || "Gagal update keranjang";
      console.error("❌ Update Cart Error:", message);
      return {
        success: false,
        message
      };
    }
  },


  // =========================================
  // REMOVE CART ITEM
  // =========================================
  removeCartItem: async (cartId) => {
    try {
      const userId = localStorage.getItem("userId");
      if (!userId) throw new Error("User ID not found");

      const res = await axiosInstance.delete(
        `/auth/cart/remove/${cartId}`,
        { headers: { user_id: userId } }
      );

      return {
        success: true,
        message: res.data?.message || "Produk berhasil dihapus dari keranjang"
      };

    } catch (err) {
      const message = err.response?.data?.message || "Gagal hapus produk";
      console.error("❌ Remove Cart Error:", message);
      return {
        success: false,
        message
      };
    }
  }

};

export default cartService;