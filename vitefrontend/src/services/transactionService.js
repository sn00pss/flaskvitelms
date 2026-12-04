import api from "./api";

const handleApiError = (error, defaultMessage = "An unexpected error occurred.") => {
  const errorMessage = error.response?.data?.message || error.message || defaultMessage;
  console.error("TransactionService API Error:", {
    status: error.response?.status,
    message: errorMessage,
    details: error.response?.data,
    endpoint: error.config?.url,
  });
  throw new Error(errorMessage);
};

const transactionService = {
  getTransactions: async (filter = {}) => {
    try {
      console.warn("Direct call to /api/transactions is not supported. Use /api/transactions/loan/<loanId> instead.");
      const params = new URLSearchParams(filter).toString();
      const url = `/transactions${params ? `?${params}` : ""}`;
      console.debug("Fetching transactions from /api" + url);
      const res = await api.get(url);
      return res.data.transactions || res.transactions || [];
    } catch (error) {
      handleApiError(error, "Failed to fetch transactions");
    }
  },
  getLoanTransactions: async (loanId) => {
    try {
      console.debug("Fetching loan transactions from /api/transactions/loan/" + loanId);
      const res = await api.get(`/transactions/loan/${loanId}`);
      return res.data.transactions || res.transactions || [];
    } catch (error) {
      handleApiError(error, "Failed to fetch loan transactions");
    }
  },
  createTransaction: async (transactionData) => {
    try {
      console.debug("Creating transaction via /api/transactions");
      const res = await api.post("/transactions", transactionData);
      return res.data.transaction || res.transaction;
    } catch (error) {
      handleApiError(error, "Failed to create transaction");
    }
  },
};

export default transactionService;