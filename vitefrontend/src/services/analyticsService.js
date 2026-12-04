import api from "./api";

const handleApiError = (error, defaultMessage = "An unexpected error occurred.") => {
  const errorMessage = error.response?.data?.message || error.message || defaultMessage;
  console.error("AnalyticsService API Error:", error.message);
  throw new Error(errorMessage);
};

const analyticsService = {
  getWaiverApprovalTrend: async () => {
    try {
      console.debug("Fetching waiver approval trend from /api/analytics/waiver-trend");
      const res = await api.get("/analytics/waiver-trend");
      return res.data.trend || res.trend || [];
    } catch (error) {
      handleApiError(error, "Failed to fetch waiver approval trend");
    }
  },
  getWaiverApprovalHeatmap: async () => {
    try {
      console.debug("Fetching waiver approval heatmap from /api/analytics/waiver-heatmap");
      const res = await api.get("/analytics/waiver-heatmap");
      return res.data.heatmap || res.heatmap || [];
    } catch (error) {
      handleApiError(error, "Failed to fetch waiver approval heatmap");
    }
  },
  getWaiverApprovalChart: async () => {
    try {
      console.debug("Fetching waiver approval chart from /api/analytics/waiver-chart");
      const res = await api.get("/analytics/waiver-chart");
      return res.data.chart || res.chart || [];
    } catch (error) {
      handleApiError(error, "Failed to fetch waiver approval chart");
    }
  },
  getWaiverApprovalTimeline: async () => {
    try {
      console.debug("Fetching waiver approval timeline from /api/analytics/waiver-timeline");
      const res = await api.get("/analytics/waiver-timeline");
      return res.data.timeline || res.timeline || [];
    } catch (error) {
      handleApiError(error, "Failed to fetch waiver approval timeline");
    }
  },
};

export default analyticsService;