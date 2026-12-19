// C:\Users\frban\Documents\SIX3ZERO-LMS\vitefrontend\src\services\api.js
import axios from "axios";
import authService from "./authService";

const API_ORIGIN =
  import.meta.env.VITE_API_URL?.replace(/\/+$/, "") || "http://127.0.0.1:5000";
const API_BASE = `${API_ORIGIN}/api`;

const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
  timeout: 60000, // keep long so a cold start can complete once awake
});

api.interceptors.request.use(
  (config) => {
    const token = authService.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((promise) => {
    if (error) promise.reject(error);
    else promise.resolve(token);
  });
  failedQueue = [];
};

const NO_REFRESH_PATHS = [
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/logout",
  "/auth/verify",
];

const shouldSkipRefresh = (url = "") =>
  NO_REFRESH_PATHS.some((path) => url.includes(path));

// ---- Cold-start retry helpers (Render free tier spins down) ----
const COLD_START_STATUSES = [502, 503, 504];
const MAX_COLD_START_RETRIES = 4; // 4 retries ≈ 2-4 min worst case
const COLD_START_BASE_DELAY = 5000; // 5s, 10s, 20s, 40s

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const isColdStartError = (error) => {
  // Gateway errors from Render's proxy while instance wakes
  if (COLD_START_STATUSES.includes(error?.response?.status)) return true;
  // No response at all → network/timeout during wake-up
  if (!error?.response && (error.code === "ECONNABORTED" || error.message === "Network Error")) {
    return true;
  }
  return false;
};

// ---- 401 refresh interceptor ----
api.interceptors.response.use(
  (response) => response.data || response,
  async (error) => {
    const originalRequest = error.config;

    // 1) Cold-start retry (before auth handling)
    if (originalRequest && isColdStartError(error)) {
      const retryCount = originalRequest._coldRetries || 0;

      if (retryCount < MAX_COLD_START_RETRIES) {
        originalRequest._coldRetries = retryCount + 1;
        const delay = COLD_START_BASE_DELAY * Math.pow(2, retryCount);
        console.warn(
          `API cold-start retry ${originalRequest._coldRetries}/${MAX_COLD_START_RETRIES} in ${delay}ms (${error.response?.status || error.code || "network"})`
        );
        await sleep(delay);
        return api(originalRequest);
      }
      // Exhausted retries — fall through to reject
    }

    // 2) 401 — try refresh token
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !shouldSkipRefresh(originalRequest.url)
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
        authService.setTokens(newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        processQueue(null, newToken);
        return api(originalRequest);
      } catch (err) {
        processQueue(err, null);
        authService.logout();
        if (window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error.response?.data || error);
  }
);

export default api;