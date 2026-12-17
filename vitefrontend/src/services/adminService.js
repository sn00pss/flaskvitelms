import api from "./api";

const handleApiError = (error, defaultMessage = "An unexpected error occurred.") => {
  const errorMessage =
    error.response?.data?.error?.message ||
    error.response?.data?.message ||
    error.message ||
    defaultMessage;
  console.error("AdminService API Error:", {
    status: error.response?.status,
    message: errorMessage,
    endpoint: error.config?.url,
  });
  throw new Error(errorMessage);
};

const unwrap = (res) => res?.data ?? res ?? {};

const adminService = {
  getAuditLog: async (page = 1, perPage = 20, action = null, userId = null) => {
    try {
      const params = { page, per_page: perPage };
      if (action) params.action = action;
      if (userId) params.user_id = userId;

      const res = await api.get("/admin/audit-log", { params });
      const body = unwrap(res);
      return {
        logs: body.logs || [],
        pagination: body.pagination || {},
      };
    } catch (error) {
      handleApiError(error, "Failed to fetch audit logs");
    }
  },

  // ⬇️ NEW — analytics summary
  getAnalyticsSummary: async () => {
    try {
      const res = await api.get("/analytics/summary");
      return unwrap(res);
    } catch (error) {
      handleApiError(error, "Failed to fetch analytics");
    }
  },
};

export default adminService;