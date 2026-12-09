import api from "./api";
import paymentService from "./paymentService";

const handleApiError = (error, defaultMessage = "An unexpected error occurred.") => {
  const errorMessage =
    error.response?.data?.error?.message ||
    error.response?.data?.message ||
    error.message ||
    defaultMessage;
  console.error("LoanService API Error:", {
    status: error.response?.status,
    message: errorMessage,
    details: error.response?.data,
    endpoint: error.config?.url,
  });
  throw new Error(errorMessage);
};

// Helper: extract data from the wrapped response
// Your backend wraps: { status, data, message, timestamp }
const unwrap = (res) => res?.data?.data ?? res?.data ?? {};

const loanService = {
  getLoans: async (filter = {}, isAdmin = false) => {
    try {
      const endpoint = isAdmin ? "/loans" : "/loans/my-loans";
      const params = new URLSearchParams(filter).toString();
      const url = params && isAdmin ? `/loans/filter?${params}` : endpoint;
      console.debug(`Fetching loans from /api${url}`);
      const res = await api.get(url);
      return unwrap(res).loans || [];
    } catch (error) {
      handleApiError(error, "Failed to fetch loans");
    }
  },

  getMyLoans: async (filter = {}) => {
    try {
      const res = await api.get("/loans/my-loans", { params: filter });
      return unwrap(res).loans || [];
    } catch (error) {
      handleApiError(error, "Failed to fetch user loans");
    }
  },

  // ⬇️ FIXED: endpoint was "/loans" — backend expects "/loans/apply"
  addLoan: async (loanData) => {
    try {
      if (!loanData.amount || !loanData.interest_rate || !loanData.term_months) {
        throw new Error("Missing required loan details");
      }
      const res = await api.post("/loans/apply", loanData);
      return unwrap(res).loan;
    } catch (error) {
      handleApiError(error, "Failed to add loan");
    }
  },

  updateLoanStatus: async (loanId, status) => {
    try {
      const res = await api.put(`/loans/${loanId}/status`, { status });
      return unwrap(res).loan;
    } catch (error) {
      handleApiError(error, "Failed to update loan status");
    }
  },

  getLoanDetails: async (loanId) => {
    try {
      const res = await api.get(`/loans/${loanId}`);
      return unwrap(res).loan;
    } catch (error) {
      handleApiError(error, "Failed to fetch loan details");
    }
  },

  getRepaymentSchedule: async (loanId) => {
    try {
      const res = await api.get(`/loans/${loanId}/schedule`);
      return unwrap(res).schedule || [];
    } catch (error) {
      handleApiError(error, "Failed to fetch repayment schedule");
    }
  },

  getPaymentsForLoan: async (loanId) => {
    try {
      return await paymentService.getPayments(loanId);
    } catch (error) {
      handleApiError(error, "Failed to fetch loan payments");
    }
  },

  // Note: /api/loans/export may not exist yet — check backend routes
  exportLoansCSV: async () => {
    try {
      const res = await api.get("/loans/export", { responseType: "blob" });
      return res.data;
    } catch (error) {
      handleApiError(error, "Failed to export loans");
    }
  },

  getApprovalHistory: async (loanId) => {
    try {
      const res = await api.get(`/loans/${loanId}/approval-history`);
      return unwrap(res).history || [];
    } catch (error) {
      handleApiError(error, "Failed to fetch approval history");
    }
  },

  getAuditTrail: async (loanId) => {
    try {
      const res = await api.get(`/loans/${loanId}/audit-trail`);
      return unwrap(res).audit_trail || [];
    } catch (error) {
      handleApiError(error, "Failed to fetch audit trail");
    }
  },

  chargeOffLoan: async (loanId, reason) => {
    try {
      const res = await api.post(`/loans/${loanId}/charge-off`, { reason });
      return unwrap(res).charge_off;
    } catch (error) {
      handleApiError(error, "Failed to charge off loan");
    }
  },

  collectLoan: async (loanId, amount, notes) => {
    try {
      const res = await api.post(`/loans/${loanId}/collect`, { amount, notes });
      return unwrap(res).collection;
    } catch (error) {
      handleApiError(error, "Failed to record collection");
    }
  },

  getDocumentAudit: async (loanId) => {
    try {
      const res = await api.get(`/loans/${loanId}/document-audit`);
      return unwrap(res).audit || [];
    } catch (error) {
      handleApiError(error, "Failed to fetch document audit");
    }
  },

  escalateLoan: async (loanId, reason) => {
    try {
      const res = await api.post(`/loans/${loanId}/escalate`, { reason });
      return unwrap(res).escalation;
    } catch (error) {
      handleApiError(error, "Failed to escalate loan");
    }
  },
};

export default loanService;