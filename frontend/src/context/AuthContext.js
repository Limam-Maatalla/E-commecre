import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import api from "../api/axios";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("userInfo");
    return saved ? JSON.parse(saved) : null;
  });

  const refreshUser = useCallback(async () => {
    try {
      const token = JSON.parse(localStorage.getItem("userInfo"))?.token;
      if (!token) return;

      const { data } = await api.get("/auth/me");
      const updatedUser = { ...data, token };
      localStorage.setItem("userInfo", JSON.stringify(updatedUser));
      setUser(updatedUser);
    } catch (err) {
      console.error("فشل في تحديث بيانات المستخدم");
    }
  }, []);

  useEffect(() => {
    if (user?.token) {
      refreshUser();
    }
  }, [user?.token, refreshUser]);

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    // لا نحفظ الجلسة إلا إذا كان الحساب مفعلاً وحصل على توكن
    if (data.token && !data.requiresOTP) {
      localStorage.setItem("userInfo", JSON.stringify(data));
      setUser(data);
    }
    return data;
  };

  const register = async (userData) => {
    const { data } = await api.post("/auth/register", userData);
    // عند التسجيل الجديد سيطلب OTP ولن يحفظ الجلسة قبل التأكيد
    if (data.token && !data.requiresOTP) {
      localStorage.setItem("userInfo", JSON.stringify(data));
      setUser(data);
    }
    return data;
  };

  const verifyOtpCode = async (email, otp) => {
    const { data } = await api.post("/auth/verify-otp", { email, otp });
    if (data.token) {
      localStorage.setItem("userInfo", JSON.stringify(data));
      setUser(data);
    }
    return data;
  };

  const logout = () => {
    localStorage.removeItem("userInfo");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        verifyOtpCode,
        logout,
        refreshUser,
        isAdmin: user?.role === "admin",
        isMerchant: user?.role === "merchant",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);