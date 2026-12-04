import api from "./api";
import paymentService from "./paymentService";

const handleApiError = (error, defaultMessage = "An unexpected error occurred.") => {
  const errorMessage = error.response?.data?.message || error.message || defaultMessage;
  console.error("LoanService API Error:", {
    status: error.response?.status,
    message: errorMessage,
    details: error.response?.data,
    endpoint: error.config?.url,
  });
  throw new Error(errorMessage);
};

const loanService = {
  getLoans: async (filter = {}, isAdmin = false) => {
    try {
      const endpoint = isAdmin ? "/loans" : "/loans/my-loans";
      const params = new URLSearchParams(filter).toString();
      const url = params && isAdmin ? `/loans/filter?${params}` : endpoint;
      console.debug(`Fetching loans from /api${url}`);
      const res = await api.get(url);
      return res.data.loans || [];
    } catch (error) {
      handleApiError(error, "Failed to fetch loans");
    }
  },

  getMyLoans: async (filter = {}) => {
    try {
      console.debug("Fetching user loans from /api/loans/my-loans");
      const res = await api.get("/loans/my-loans", { params: filter });
      return res.data.loans || [];
    } catch (error) {
      handleApiError(error, "Failed to fetch user loans");
    }
  },

  addLoan: async (loanData) => {
    try {
      if (!loanData.amount || !loanData.interest_rate || !loanData.term_months) {
        throw new Error("Missing required loan details");
      }
      console.debug("Creating loan via /api/loans");
      const res = await api.post("/loans", loanData);
      return res.data.loan;
    } catch (error) {
      handleApiError(error, "Failed to add loan");
    }
  },

  updateLoanStatus: async (loanId, status) => {
    try {
      console.debug(`Updating loan status for loan ${loanId}`);
      const res = await api.put(`/loans/${loanId}/status`, { status });
      return res.data.loan;
    } catch (error) {
      handleApiError(error, "Failed to update loan status");
    }
  },

  getLoanDetails: async (loanId) => {
    try {
      console.debug(`Fetching details for loan ${loanId}`);
      const res = await api.get(`/loans/${loanId}`);
      return res.data.loan;
    } catch (error) {
      handleApiError(error, "Failed to fetch loan details");
    }
  },

  getRepaymentSchedule: async (loanId) => {
    try {
      console.debug(`Fetching repayment schedule for loan ${loanId}`);
      const res = await api.get(`/loans/${loanId}/schedule`);
      return res.data.schedule || [];
    } catch (error) {
      handleApiError(error, "Failed to fetch repayment schedule");
    }
  },

  getPaymentsForLoan: async (loanId) => {
    try {
      console.debug("Fetching payments for loan via paymentService");
      const payments = await paymentService.getPayments(loanId);
      return payments;
    } catch (error) {
      handleApiError(error, "Failed to fetch loan payments");
    }
  },

  exportLoansCSV: async () => {
    try {
      console.debug("Exporting loans from /api/loans/export");
      const res = await api.get("/loans/export", { responseType: "blob" });
      return res.data;
    } catch (error) {
      handleApiError(error, "Failed to export loans");
    }
  },

  getApprovalHistory: async (loanId) => {
    try {
      console.debug(`Fetching approval history for loan ${loanId}`);
      const res = await api.get(`/loans/${loanId}/approval-history`);
      return res.data.history || [];
    } catch (error) {
      handleApiError(error, "Failed to fetch approval history");
    }
  },

  getAuditTrail: async (loanId) => {
    try {
      console.debug(`Fetching audit trail for loan ${loanId}`);
      const res = await api.get(`/loans/${loanId}/audit-trail`);
      return res.data.audit_trail || [];
    } catch (error) {
      handleApiError(error, "Failed to fetch audit trail");
    }
  },

  chargeOffLoan: async (loanId, reason) => {
    try {
      console.debug(`Charging off loan ${loanId}`);
      const res = await api.post(`/loans/${loanId}/charge-off`, { reason });
      return res.data.charge_off;
    } catch (error) {
      handleApiError(error, "Failed to charge off loan");
    }
  },

  collectLoan: async (loanId, amount, notes) => {
    try {
      console.debug(`Recording collection for loan ${loanId}`);
      const res = await api.post(`/loans/${loanId}/collect`, { amount, notes });
      return res.data.collection;
    } catch (error) {
      handleApiError(error, "Failed to record collection");
    }
  },

  getDocumentAudit: async (loanId) => {
    try {
      console.debug(`Fetching document audit for loan ${loanId}`);
      const res = await api.get(`/loans/${loanId}/document-audit`);
      return res.data.audit || [];
    } catch (error) {
      handleApiError(error, "Failed to fetch document audit");
    }
  },

  escalateLoan: async (loanId, reason) => {
    try {
      console.debug(`Escalating loan ${loanId}`);
      const res = await api.post(`/loans/${loanId}/escalate`, { reason });
      return res.data.escalation;
    } catch (error) {
      handleApiError(error, "Failed to escalate loan");
    }
  },
};

export default loanService;