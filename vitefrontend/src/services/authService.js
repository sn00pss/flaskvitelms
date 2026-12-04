import api from "./api";

const authService = {
  getToken: () => sessionStorage.getItem("access_token"),
  getRefreshToken: () => sessionStorage.getItem("refresh_token"),

  setTokens: (access, refresh) => {
    if (access) sessionStorage.setItem("access_token", access);
    if (refresh) sessionStorage.setItem("refresh_token", refresh);
  },

  login: async (credentials) => {
    try {
      const res = await api.post("/auth/login", credentials);

      // res is already the backend's response object due to api.js interceptor
      // Unwrap from .data field
      const access_token = res?.data?.access_token;
      const refresh_token = res?.data?.refresh_token;
      const user = res?.data?.user;

      if (!access_token || !refresh_token) {
        console.error("Login response received:", res);
        throw new Error("Server did not return authentication tokens.");
      }

      authService.setTokens(access_token, refresh_token);

      return { user, access_token, refresh_token };

    } catch (error) {
      const msg =
        error.response?.data?.message ||
        error.message ||
        "Login failed. Please check your credentials.";
      throw new Error(msg);
    }
  },

  register: async (data) => {
    try {
      const res = await api.post("/auth/register", data);
      return res.data;
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        error.message ||
        "Registration failed.";
      throw new Error(msg);
    }
  },

  logout: () => {
    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("refresh_token");
    window.dispatchEvent(new Event("auth-logout"));
  },

  getCurrentUser: async () => {
    try {
      const res = await api.get("/users/profile");
      return res?.data?.user || null;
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
      return res.data;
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
      authService.logout();
      throw new Error("Session expired. Please log in again.");
    }

    try {
      // /auth/refresh expects a POST with the refresh token.
      // If backend expects the token in JSON: { refresh_token: ... }
      const res = await api.post("/auth/refresh", { refresh_token: refresh });

      const access_token = res?.data?.access_token;

      if (!access_token) throw new Error("Invalid refresh response.");

      sessionStorage.setItem("access_token", access_token);

      return access_token;
    } catch (error) {
      authService.logout();
      const msg =
        error.response?.data?.message ||
        error.message ||
        "Session expired. Please log in again.";
      throw new Error(msg);
    }
  }
};

export default authService;
