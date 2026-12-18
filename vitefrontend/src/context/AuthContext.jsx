// C:\Users\frban\Documents\SIX3ZERO-LMS\vitefrontend\src\context\AuthContext.jsx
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
        authService.logout();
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

    // Named handler so removeEventListener actually removes the same fn
    const handleLogoutEvent = () => setUser(null);
    window.addEventListener("auth-logout", handleLogoutEvent);
    return () => {
      window.removeEventListener("auth-logout", handleLogoutEvent);
    };
  }, [checkAuth]);

  const login = async (credentials) => {
    const loginResult = await authService.login(credentials);
    setUser(loginResult.user);
    return loginResult;
  };

  const logout = useCallback(async () => {
    await authService.logout(); // awaits server blacklist best-effort
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const userData = await authService.getCurrentUser();
      setUser(userData);
    } catch {
      setUser(null);
      await authService.logout();
    }
  }, []);

  const refreshToken = useCallback(async () => {
    const token = await authService.refreshToken();
    await refreshUser();
    return token;
  }, [refreshUser]);

  return (
    <AuthContext.Provider
      value={{ user, loading, login, logout, refreshUser, refreshToken }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => React.useContext(AuthContext);