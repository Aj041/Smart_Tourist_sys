// src/context/AuthContext.js
import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authApi } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(() => {
    try { return JSON.parse(localStorage.getItem("safetour_user")); } catch { return null; }
  });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const login = useCallback(async (email, password) => {
    setLoading(true); setError(null);
    try {
      const { data } = await authApi.login({ email, password });
      localStorage.setItem("safetour_token", data.token);
      localStorage.setItem("safetour_user",  JSON.stringify(data.data));
      setUser(data.data);
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.error || "Login failed";
      setError(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (name, email, password, role = "tourist") => {
    setLoading(true); setError(null);
    try {
      const { data } = await authApi.register({ name, email, password, role });
      localStorage.setItem("safetour_token", data.token);
      localStorage.setItem("safetour_user",  JSON.stringify(data.data));
      setUser(data.data);
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.error || "Registration failed";
      setError(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("safetour_token");
    localStorage.removeItem("safetour_user");
    setUser(null);
  }, []);

  const isAdmin     = user?.role === "admin";
  const isAuthority = user?.role === "admin" || user?.role === "authority";
  const isLoggedIn  = !!user;

  return (
    <AuthContext.Provider value={{ user, loading, error, login, register, logout, isAdmin, isAuthority, isLoggedIn }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
};
