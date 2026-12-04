import React, { createContext, useState, useEffect, useCallback } from "react";
import authService from "@/services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    try {
      const token = authService.getToken();
      if (!token) {
        setUser(null);
        authService.logout(); // Clear tokens if any
        return;
      }

      const userData = await authService.getCurrentUser();
      setUser(userData);
    } catch {
      setUser(null);
      authService.logout();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
    // Listen to logout event to sync tabs
    window.addEventListener("auth-logout", () => setUser(null));
    return () =>
      window.removeEventListener("auth-logout", () => setUser(null));
  }, [checkAuth]);

  const login = async (credentials) => {
    const loginResult = await authService.login(credentials);
    setUser(loginResult.user);
    return loginResult; // return whole result, including tokens if needed
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const refreshUser = useCallback(async () => {
    try {
      const userData = await authService.getCurrentUser();
      setUser(userData);
    } catch {
      setUser(null);
      authService.logout();
    }
  }, []);

  const refreshToken = useCallback(async () => {
    const token = await authService.refreshToken();
    await refreshUser();
    return token;
  }, [refreshUser]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        refreshUser,
        refreshToken
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => React.useContext(AuthContext);