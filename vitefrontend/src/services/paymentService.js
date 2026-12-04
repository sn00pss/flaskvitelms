import api from "./api";

const handleApiError = (error, defaultMessage = "An unexpected error occurred.") => {
  const errorMessage = error.response?.data?.message || error.message || defaultMessage;
  console.error("PaymentService API Error:", {
    status: error.response?.status,
    message: errorMessage,
    details: error.response?.data,
    endpoint: error.config?.url,
  });
  throw new Error(errorMessage);
};

const paymentService = {
  makePayment: async (loanId, paymentData) => {
    try {
      console.debug("Making payment to /api/payments");
      const res = await api.post("/payments", { ...paymentData, loan_id: loanId });
      return res.data.payment || res.payment;
    } catch (error) {
      handleApiError(error, "Failed to make payment");
    }
  },
  getPayments: async (loanId) => {
    try {
      console.debug("Fetching payments from /api/payments/loan/" + loanId);
      const res = await api.get(`/payments/loan/${loanId}`);
      return res.data.payments || res.payments || [];
    } catch (error) {
      handleApiError(error, "Failed to fetch payment history");
    }
  },
  refundPayment: async (paymentId) => {
    try {
      console.debug("Refunding payment via /api/payments/" + paymentId);
      const res = await api.post(`/payments/${paymentId}/refund`);
      return res.data.refund || res.refund;
    } catch (error) {
      handleApiError(error, "Failed to refund payment");
    }
  },
};

export default paymentService;