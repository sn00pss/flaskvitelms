import api from "./api";

const handleApiError = (error, defaultMessage = "An unexpected error occurred.") => {
  const errorMessage =
    error.response?.data?.error?.message ||
    error.response?.data?.message ||
    error.message ||
    defaultMessage;
  console.error("PaymentService API Error:", {
    status: error.response?.status,
    message: errorMessage,
    details: error.response?.data,
    endpoint: error.config?.url,
  });
  throw new Error(errorMessage);
};

// Backend wraps: { status, data, message, timestamp }
// api.js interceptor already returns response.data, so `res` IS that body
const unwrap = (res) => res?.data?.data ?? res?.data ?? {};

const paymentService = {
  makePayment: async (loanId, paymentData) => {
    try {
      console.debug("Making payment to /api/payments");
      const res = await api.post("/payments", {
        ...paymentData,
        loan_id: loanId,
      });
      return unwrap(res).payment;
    } catch (error) {
      handleApiError(error, "Failed to make payment");
    }
  },

  getPayments: async (loanId) => {
    try {
      console.debug("Fetching payments from /api/payments/loan/" + loanId);
      const res = await api.get(`/payments/loan/${loanId}`);
      return unwrap(res).payments || [];
    } catch (error) {
      handleApiError(error, "Failed to fetch payment history");
    }
  },

  getPaymentDetails: async (paymentId) => {
    try {
      const res = await api.get(`/payments/${paymentId}`);
      return unwrap(res).payment;
    } catch (error) {
      handleApiError(error, "Failed to fetch payment details");
    }
  },

  // ⚠️ Backend doesn't have a refund endpoint yet — remove or comment if not needed
  // refundPayment: async (paymentId) => {
  //   try {
  //     const res = await api.post(`/payments/${paymentId}/refund`);
  //     return unwrap(res).refund;
  //   } catch (error) {
  //     handleApiError(error, "Failed to refund payment");
  //   }
  // },
};

export default paymentService;