import api from "./api";

const handleApiError = (error, defaultMessage = "An unexpected error occurred.") => {
  const errorMessage =
    error.response?.data?.error?.message ||
    error.response?.data?.message ||
    error.message ||
    defaultMessage;
  console.error("UserService API Error:", {
    status: error.response?.status,
    message: errorMessage,
    details: error.response?.data,
    endpoint: error.config?.url,
  });
  throw new Error(errorMessage);
};

// Backend wraps: { status, data, message, timestamp }
// api.js interceptor returns response.data (the full body)
const unwrap = (res) => res?.data ?? res ?? {};

const userService = {
  // Get all users (admin only) — paginated
  getUsers: async (page = 1, perPage = 20) => {
    try {
      const res = await api.get("/users/", {
        params: { page, per_page: perPage },
      });
      const body = unwrap(res);
      return {
        users: body.users || [],
        pagination: body.pagination || {},
      };
    } catch (error) {
      handleApiError(error, "Failed to fetch users");
    }
  },

  // Get a single user by ID
  getUser: async (userId) => {
    try {
      const res = await api.get(`/users/${userId}`);
      return unwrap(res).user;
    } catch (error) {
      handleApiError(error, "Failed to fetch user");
    }
  },

  // Update user profile (any fields)
  updateUser: async (userId, userData) => {
    try {
      const res = await api.put(`/users/${userId}`, userData);
      return unwrap(res).user;
    } catch (error) {
      handleApiError(error, "Failed to update user");
    }
  },

  // ⬇️ NEW — change a user's role (admin only)
  updateUserRole: async (userId, role) => {
    try {
      const res = await api.put(`/users/${userId}/role`, { role });
      return unwrap(res).user;
    } catch (error) {
      handleApiError(error, "Failed to update user role");
    }
  },

  // ⬇️ NEW — toggle user active status (admin only)
  deactivateUser: async (userId) => {
    try {
      const res = await api.put(`/users/${userId}/status`);
      return unwrap(res).user;
    } catch (error) {
      handleApiError(error, "Failed to toggle user status");
    }
  },

  // Delete a user (admin only) — backend doesn't have this endpoint yet
  // deleteUser: async (userId) => {
  //   try {
  //     const res = await api.delete(`/users/${userId}`);
  //     return res;
  //   } catch (error) {
  //     handleApiError(error, "Failed to delete user");
  //   }
  // },
};

export default userService;