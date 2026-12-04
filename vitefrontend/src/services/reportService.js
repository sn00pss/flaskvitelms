import api from "./api";

const handleApiError = (error, defaultMessage = "An unexpected error occurred.") => {
  const errorMessage = error.response?.data?.message || error.message || defaultMessage;
  console.error("ReportService API Error:", {
    status: error.response?.status,
    message: errorMessage,
    details: error.response?.data,
    originalError: error,
  });
  throw new Error(errorMessage);
};

const reportService = {
  // Generate and download a report (admin/staff)
  downloadReport: async (reportType, params = {}) => {
    try {
      const query = new URLSearchParams(params).toString();
      const res = await api.get(
        `/reports/${reportType}${query ? "?" + query : ""}`,
        { responseType: "blob" },
      );
      // When responseType is 'blob', axios puts the blob content directly into response.data
      // And api.js interceptor returns response.data directly. So, 'res' will be the blob.
      return res;
    } catch (error) {
      handleApiError(error, "Failed to download report");
    }
  },
};

export default reportService;