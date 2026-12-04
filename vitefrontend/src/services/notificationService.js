import api from "./api";

const handleApiError = (error, defaultMessage = "An unexpected error occurred.") => {
  const errorMessage = error.response?.data?.message || error.message || defaultMessage;
  console.error("NotificationService API Error:", {
    status: error.response?.status,
    message: errorMessage,
    details: error.response?.data,
    originalError: error,
  });
  throw new Error(errorMessage);
};

const notificationService = {
  // Get all notifications for the current user
  getNotifications: async () => {
    try {
      const res = await api.get("/notifications");
      // Adjust based on your backend response structure
      return res.notifications || res.data?.notifications || [];
    } catch (error) {
      handleApiError(error, "Failed to fetch notifications");
    }
  },

  // Mark a notification as read
  markAsRead: async (notificationId) => {
    try {
      const res = await api.post(`/notifications/${notificationId}/read`);
      // Return response data if there's any confirmation needed
      return res;
    } catch (error) {
      handleApiError(error, "Failed to mark notification as read");
    }
  },

  // (Optional) Send a notification (admin/staff)
  sendNotification: async (notificationData) => {
    try {
      const res = await api.post("/notifications/send", notificationData);
      // Return response data if there's any confirmation needed
      return res;
    } catch (error) {
      handleApiError(error, "Failed to send notification");
    }
  },
};

export default notificationService;