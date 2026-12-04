import axios from "axios";
import authService from "./authService";

const API_BASE = "http://127.0.0.1:5000/api";

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

/* -----------------------------------------------------------
   REQUEST INTERCEPTOR
----------------------------------------------------------- */
api.interceptors.request.use(
  (config) => {
    const token = authService.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // POST-only endpoints (optional, you can remove this if not needed)
    // Only block GET/PUT/DELETE if you want to enforce strict REST policy
    // This is more for documentation, not necessary for auth.
    /*
    const postOnlyEndpoints = [
      "/auth/login",
      "/auth/register",
      "/auth/refresh",
      "/payments",
      "/transactions",
    ];
    if (
      postOnlyEndpoints.some((endpoint) =>
        config.url.startsWith(endpoint)
      ) &&
      config.method.toLowerCase() !== "post"
    ) {
      return Promise.reject(
        new Error(`The endpoint ${config.url} only accepts POST requests.`)
      );
    }
    */
    return config;
  },
  (error) => Promise.reject(error)
);

/* -----------------------------------------------------------
   TOKEN REFRESH HANDLING
----------------------------------------------------------- */
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve(token);
    }
  });
  failedQueue = [];
};

/* -----------------------------------------------------------
   RESPONSE INTERCEPTOR
----------------------------------------------------------- */
api.interceptors.response.use(
  (response) => response.data || response,
  async (error) => {
    const originalRequest = error.config;

    // Intercept 401, try to refresh token if not already retried
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url.includes("/auth/refresh")
    ) {
      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      isRefreshing = true;

      try {
        const newToken = await authService.refreshToken();
        authService.setTokens(newToken);   // FIX: use setTokens to store new access token

        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        processQueue(null, newToken);

        return api(originalRequest);
      } catch (err) {
        processQueue(err, null);
        authService.logout();              // FIX: use logout to clear session
        window.location.href = "/login";
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error.response?.data || error);
  }
);

export default api;