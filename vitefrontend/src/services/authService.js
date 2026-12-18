// C:\Users\frban\Documents\SIX3ZERO-LMS\vitefrontend\src\services\authService.js
import api from "./api";

const ACCESS_KEY = "access_token";
const REFRESH_KEY = "refresh_token";

const authService = {
  getToken: () => sessionStorage.getItem(ACCESS_KEY),
  getRefreshToken: () => sessionStorage.getItem(REFRESH_KEY),

  setTokens: (access, refresh) => {
    if (typeof access === "object" && access !== null) {
      const { access_token, refresh_token } = access;
      if (access_token) sessionStorage.setItem(ACCESS_KEY, access_token);
      if (refresh_token) sessionStorage.setItem(REFRESH_KEY, refresh_token);
      return;
    }
    if (access) sessionStorage.setItem(ACCESS_KEY, access);
    if (refresh) sessionStorage.setItem(REFRESH_KEY, refresh);
  },

  login: async (credentials) => {
    try {
      const res = await api.post("/auth/login", credentials);
      const payload = res?.data ?? res;
      const access_token = payload?.access_token;
      const refresh_token = payload?.refresh_token;
      const user = payload?.user;

      if (!access_token || !refresh_token) {
        console.error("Login response received:", res);
        throw new Error("Server did not return authentication tokens.");
      }

      authService.setTokens(access_token, refresh_token);
      return { user, access_token, refresh_token };
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Login failed. Please check your credentials.";
      throw new Error(msg);
    }
  },

  register: async (data) => {
    try {
      const res = await api.post("/auth/register", data);
      return res?.data ?? res;
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Registration failed.";
      throw new Error(msg);
    }
  },

  logout: async () => {
    // Best-effort server-side blacklist (ignore failure)
    try {
      if (authService.getToken()) {
        await api.post("/auth/logout");
      }
    } catch (_) {
      /* ignore */
    }

    const hadSession =
      sessionStorage.getItem(ACCESS_KEY) || sessionStorage.getItem(REFRESH_KEY);
    sessionStorage.removeItem(ACCESS_KEY);
    sessionStorage.removeItem(REFRESH_KEY);
    if (hadSession) {
      window.dispatchEvent(new Event("auth-logout"));
    }
  },

  getCurrentUser: async () => {
    try {
      const res = await api.get("/users/profile");
      const payload = res?.data ?? res;
      return payload?.user ?? payload ?? null;
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        error.message ||
        "Failed to fetch user profile.";
      throw new Error(msg);
    }
  },

  verifyEmail: async (token) => {
    try {
      const res = await api.get(`/auth/verify/${token}`);
      return res?.data ?? res;
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        error.message ||
        "Email verification failed.";
      throw new Error(msg);
    }
  },

  refreshToken: async () => {
    const refresh = authService.getRefreshToken();
    if (!refresh) {
      await authService.logout();
      throw new Error("Session expired. Please log in again.");
    }

    try {
      // Backend accepts refresh_token in JSON body (and rotates both tokens)
      const res = await api.post("/auth/refresh", { refresh_token: refresh });
      const payload = res?.data ?? res;
      const access_token = payload?.access_token;
      const new_refresh = payload?.refresh_token;

      if (!access_token) throw new Error("Invalid refresh response.");

      authService.setTokens(access_token, new_refresh);
      return access_token;
    } catch (error) {
      await authService.logout();
      const msg =
        error.response?.data?.message ||
        error.message ||
        "Session expired. Please log in again.";
      throw new Error(msg);
    }
  },
};

export default authService;