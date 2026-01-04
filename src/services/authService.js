// src/services/authService.js
import axiosInstance from "../api/axios";

export const authService = {
  login: async (username, password) => {
    try {
      const response = await axiosInstance.post(
        "/auth/login",
        { username, password },
        { withCredentials: true }
      );

      if (response.data.success) {
        let user = response.data.data?.user;

        if (!user) {
          throw new Error("User data not found in login response");
        }

        localStorage.setItem("user", JSON.stringify(user));
        localStorage.setItem("userId", String(user.id));
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("role_id", String(user.role_id));
        localStorage.setItem("isAdmin", user.role_id === 3 ? "true" : "false");

        console.log("✅ Login Success:", user.username);
      }

      return {
        success: true,
        data: response.data.data,
        message: response.data.message,
      };
    } catch (error) {
      console.error("❌ Login Error:", error);
      return {
        success: false,
        message: error.response?.data?.message || "Login gagal.",
      };
    }
  },

  register: async (userData) => {
    try {
      const payload = {
        name: userData.name.trim(),
        username: userData.username.trim(),
        email: userData.email.trim(),
        password: userData.password,
        confirmPassword: userData.confirmPassword,
        phone: (userData.phone || "").trim(),
        first_name: userData.first_name ? userData.first_name.trim() : null,
        last_name: userData.last_name ? userData.last_name.trim() : null,
        address: userData.address ? userData.address.trim() : null,
        role: userData.role || "user",
      };

      const response = await axiosInstance.post("/auth/register", payload);

      if (response.data.success) {
        let user = response.data.data;

        if (!user) {
          throw new Error("User data not found in register response");
        }

        localStorage.setItem("user", JSON.stringify(user));
        localStorage.setItem("userId", String(user.id));
        localStorage.setItem("role_id", String(user.role_id));
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("isAdmin", user.role_id === 3 ? "true" : "false");

        console.log("✅ Register Success:", user.username);
      }

      return {
        success: true,
        data: response.data.data,
        message: response.data.message,
      };
    } catch (error) {
      console.error("❌ Register Error:", error.response?.data || error.message);
      return {
        success: false,
        message:
          error.response?.data?.message ||
          "Registrasi gagal. Silakan coba lagi.",
        error: error.response?.data || error.message,
      };
    }
  },

  getProfile: async () => {
    try {
      const response = await axiosInstance.get("/auth/profile", {
        withCredentials: true,
      });

      if (response.data.success) {
        let user = response.data.data?.user;

        if (!user) {
          const localUser = authService.getCurrentUser();
          if (localUser) {
            user = localUser;
          } else {
            throw new Error("User data not found in response or localStorage");
          }
        }

        localStorage.setItem("user", JSON.stringify(user));
        console.log("✅ Profile Retrieved:", user.username);

        return { success: true, data: response.data.data };
      } else {
        const errorMsg = response.data.message || "Gagal mengambil profil";
        console.error("❌ Get Profile Error:", errorMsg);
        return {
          success: false,
          message: errorMsg,
        };
      }
    } catch (error) {
      console.error("❌ Get Profile Error:", error.response?.data || error.message);
      return {
        success: false,
        message: error.response?.data?.message || "Gagal mengambil profil.",
      };
    }
  },

  updateProfile: async (profileData) => {
    try {
      const formData = new FormData();
      Object.keys(profileData).forEach((key) => {
        if (profileData[key] !== undefined && profileData[key] !== "") {
          formData.append(key, profileData[key]);
        }
      });

      const response = await axiosInstance.post("/auth/profile", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: true,
      });

      if (response.data.success) {
        let user = response.data.data?.user;

        if (!user) {
          const localUser = authService.getCurrentUser();
          if (localUser) {
            user = localUser;
          } else {
            throw new Error("User data not found in response or localStorage");
          }
        }

        localStorage.setItem("user", JSON.stringify(user));
        console.log("✅ Profile Updated:", user.username);

        return {
          success: true,
          data: response.data.data,
          message: response.data.message,
        };
      } else {
        const errorMsg = response.data.message || "Gagal update profil";
        console.error("❌ Update Profile Error:", errorMsg);
        return {
          success: false,
          message: errorMsg,
        };
      }
    } catch (error) {
      console.error("❌ Update Profile Error:", error.response?.data || error.message);
      return {
        success: false,
        message: error.response?.data?.message || "Gagal update profil.",
      };
    }
  },

  logout: () => {
    localStorage.clear();
    console.log("✅ Logout Success");
    window.location.href = "/";
  },

  isLoggedIn: () => localStorage.getItem("isLoggedIn") === "true",
  getCurrentUser: () => {
    const userStr = localStorage.getItem("user");
    return userStr ? JSON.parse(userStr) : null;
  },
};

export default authService;