import api from "./api";

const handleApiError = (error, defaultMessage = "An unexpected error occurred.") => {
  const errorMessage = error.response?.data?.message || error.message || defaultMessage;
  console.error("UserService API Error:", {
    status: error.response?.status,
    message: errorMessage,
    details: error.response?.data,
    originalError: error,
  });
  throw new Error(errorMessage);
};

const userService = {
  // Get all users (admin only)
  getUsers: async () => {
    try {
      const res = await api.get("/users");
      return res.users || res.data?.users || [];
    } catch (error) {
      handleApiError(error, "Failed to fetch users");
    }
  },

  // Get a single user by ID
  getUser: async (userId) => {
    try {
      const res = await api.get(`/users/${userId}`);
      return res.user || res.data?.user;
    } catch (error) {
      handleApiError(error, "Failed to fetch user");
    C}
  },

  // Update user profile
  updateUser: async (userId, userData) => {
    try {
      const res = await api.put(`/users/${userId}`, userData);
      return res.user || res.data?.user;
    } catch (error) {
      handleApiError(error, "Failed to update user");
    }
  },

  // Delete a user (admin only)
  deleteUser: async (userId) => {
    try {
      const res = await api.delete(`/users/${userId}`);
      return res; // Return response if backend sends confirmation
    } catch (error) {
      handleApiError(error, "Failed to delete user");
    }
  },
};

export default userService;