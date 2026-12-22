import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import loanService from "../../services/loanService";
import paymentService from "../../services/paymentService";
import RepaymentScheduleTable from "../../components/RepaymentScheduleTable";
import BalanceChart from "../../components/BalanceChart";
import PaymentForm from "../../components/PaymentForm";
import LoadingSpinner from "../../components/LoadingSpinner";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

const STATUS_COLORS = {
  pending: "bg-yellow-100 text-yellow-800",
  approved: "bg-blue-100 text-blue-800",
  rejected: "bg-red-100 text-red-800",
  active: "bg-green-100 text-green-800",
  paid: "bg-gray-100 text-gray-800",
  defaulted: "bg-red-200 text-red-900",
  closed: "bg-gray-200 text-gray-700",
};

function LoanDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loan, setLoan] = useState(null);
  const [schedule, setSchedule] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingSchedule, setLoadingSchedule] = useState(false);
  const [loadingPayments, setLoadingPayments] = useState(false);
  const [error, setError] = useState(null);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [showDisburseConfirm, setShowDisburseConfirm] = useState(false);
  const [disbursing, setDisbursing] = useState(false);
  const [disburseError, setDisburseError] = useState(null);
  const [downloadingReport, setDownloadingReport] = useState(false);
  const [reportError, setReportError] = useState(null);

  const handleDownloadReport = async () => {
    setDownloadingReport(true);
    setReportError(null);
    try {
      const res = await api.get(`/reports/loan/${loan.id}.pdf`, {
        responseType: "blob",
      });
      if (res?.type?.includes("application/json")) {
        const text = await res.text();
        let msg = "Failed to generate report.";
        try {
          const parsed = JSON.parse(text);
          msg = parsed.message || parsed.error || msg;
        } catch (_) { /* ignore */ }
        throw new Error(msg);
      }
      const link = document.createElement("a");
      link.href = URL.createObjectURL(res);
      link.download = `loan_${loan.id}_report.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
    } catch (err) {
      console.error("Loan report download error:", err);
      setReportError(err?.message || "Failed to download loan report.");
    } finally {
      setDownloadingReport(false);
    }
  };

  // ---- Fetch loan details ----
  useEffect(() => {
    const fetchLoan = async () => {
      setLoading(true);
      setError(null);
      try {
        const loanData = await loanService.getLoanDetails(id);
        setLoan(loanData);
      } catch (err) {
        if (err.message?.toLowerCase().includes("forbidden") ||
            err.message?.toLowerCase().includes("access")) {
          navigate("/unauthorized", { replace: true });
          return;
        }
        if (err.message?.toLowerCase().includes("not found")) {
          setError("Loan not found");
        } else {
          setError(err.message || "Failed to load loan");
        }
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchLoan();
  }, [id, navigate]);

  // ---- Fetch schedule ----
  const fetchSchedule = useCallback(async () => {
    if (!id) return;
    setLoadingSchedule(true);
    try {
      const sched = await loanService.getRepaymentSchedule(id);
      setSchedule(sched);
    } catch (err) {
      console.error("Failed to fetch schedule:", err);
      setSchedule([]);
    } finally {
      setLoadingSchedule(false);
    }
  }, [id]);

  useEffect(() => {
    fetchSchedule();
  }, [fetchSchedule]);

  // ---- Fetch payments ----
  const fetchPayments = useCallback(async () => {
    if (!id) return;
    setLoadingPayments(true);
    try {
      const pays = await paymentService.getPayments(id);
      setPayments(pays || []);
    } catch (err) {
      console.error("Failed to fetch payments:", err);
      setPayments([]);
    } finally {
      setLoadingPayments(false);
    }
  }, [id]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  // ---- Refresh after payment ----
  const handlePaymentSuccess = async () => {
    setShowPaymentForm(false);
    await Promise.all([fetchSchedule(), fetchPayments()]);
    // Also refetch loan to update status (e.g., approved → paid)
    try {
      const loanData = await loanService.getLoanDetails(id);
      setLoan(loanData);
    } catch (err) {
      console.error("Failed to refetch loan:", err);
    }
  };

  const handleDisburse = async () => {
    setDisbursing(true);
    setDisburseError(null);
    try {
      await loanService.updateLoanStatus(loan.id, "active");
      const loanData = await loanService.getLoanDetails(id);
      setLoan(loanData);
      setShowDisburseConfirm(false);
    } catch (err) {
      setDisburseError(err.message || "Failed to disburse loan");
    } finally {
      setDisbursing(false);
    }
  };

  // ---- Access control for "Make Payment" button ----
  const canPay = () => {
    if (!loan || !user) return false;
    if (user.role === "admin") return true;
    return loan.borrower_id === user.id;
  };

  const canMakePayment = canPay() && loan?.status !== "paid" && loan?.status !== "rejected" && loan?.status !== "closed";
  const isAdmin = user?.role === "admin";
  const canDisburse = isAdmin && (loan?.status || "").toLowerCase() === "approved";

  // ---- Render ----
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
        <div className="bg-white p-8 rounded-lg shadow-lg text-center max-w-md">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error</h1>
          <p className="text-gray-700 mb-6">{error}</p>
          <div className="flex gap-2 justify-center">
            <button
              onClick={() => navigate(-1)}
              className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded"
            >
              ← Back
            </button>
            <Link
              to="/dashboard"
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!loan) {
    return (
      <div className="text-center p-8 text-gray-500">Loan not found.</div>
    );
  }

  const status = (loan.status || "").toLowerCase();
  const statusClass = STATUS_COLORS[status] || "bg-gray-100 text-gray-800";

  return (
    <div className="flex flex-col items-center min-h-screen bg-gray-100 p-4">
      <div className="w-full max-w-5xl">
        {/* Back link */}
        <div className="mb-4 flex justify-between items-center">
          <button
            onClick={() => navigate(-1)}
            className="text-red-600 hover:text-red-800 font-medium"
          >
            ← Back
          </button>
          <button
            onClick={handleDownloadReport}
            disabled={downloadingReport}
            className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white px-4 py-2 rounded font-medium"
          >
            {downloadingReport ? "Generating PDF..." : "Download Loan Report PDF"}
          </button>
        </div>
        {reportError && (
          <div className="bg-red-50 border border-red-300 text-red-700 px-3 py-2 rounded mb-3 text-sm">
            {reportError}
          </div>
        )}

        {/* Header card */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border-l-4 border-red-600">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-red-700">Loan #{loan.id}</h1>
                <span
                  className={`inline-block px-3 py-1 rounded text-xs font-semibold uppercase ${statusClass}`}
                >
                  {status}
                </span>
              </div>
              <p className="text-gray-600">
                <strong>Borrower:</strong>{" "}
                {loan.borrower_display_name || `User #${loan.borrower_id}`}
                {loan.borrower_number && (
                  <span className="font-mono text-xs text-gray-500 ml-2">
                    {loan.borrower_number}
                  </span>
                )}
              </p>
              {loan.purpose && (
                <p className="text-gray-600">
                  <strong>Purpose:</strong> {loan.purpose}
                </p>
              )}
              <p className="text-gray-600">
                <strong>Created:</strong>{" "}
                {loan.created_at
                  ? new Date(loan.created_at).toLocaleString()
                  : "—"}
              </p>
            </div>
            <div className="flex gap-2">
              {canDisburse && (
                <button
                  onClick={() => setShowDisburseConfirm(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-medium"
                >
                  Disburse Loan
                </button>
              )}
              {canMakePayment && (
                <button
                  onClick={() => setShowPaymentForm(true)}
                  className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded font-medium"
                >
                  Make Payment
                </button>
              )}
            </div>
          </div>

        </div>

        {/* ==== Loan summary: Principal → Owed → Paid → Remaining ==== */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-2xl shadow-lg p-5 border-l-4 border-gray-500">
            <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Principal</div>
            <div className="text-2xl font-bold text-gray-900">
              ₱{Number(loan.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {loan.interest_rate}% × {loan.term_months} months
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-5 border-l-4 border-purple-600">
            <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Total Interest</div>
            <div className="text-2xl font-bold text-purple-700">
              ₱{Number(loan.total_interest ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
            <div className="text-xs text-gray-500 mt-1">Amortized over term</div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-5 border-l-4 border-green-600">
            <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Total Paid</div>
            <div className="text-2xl font-bold text-green-700">
              ₱{Number(loan.total_paid ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              of ₱{Number(loan.total_owed ?? loan.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })} owed
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-5 border-l-4 border-orange-500">
            <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Remaining Balance</div>
            <div className="text-2xl font-bold text-orange-600">
              ₱{Number(loan.remaining_balance ?? loan.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {loan.status === "paid" ? "Fully paid ✓" : `${loan.progress_percent ?? 0}% repaid`}
            </div>
          </div>
        </div>

        {/* Schedule table */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-red-700">Repayment Schedule</h2>
            <span className="text-xs text-gray-500 italic">
              Original projection — payments are not recalculated here
            </span>
          </div>
          <RepaymentScheduleTable schedule={schedule} loading={loadingSchedule} />
        </div>

        {/* Balance chart */}
        {schedule.length > 0 && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <BalanceChart schedule={schedule} />
          </div>
        )}

        {/* Payment history */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-red-700 mb-4">Payment History</h2>
          {loadingPayments ? (
            <div className="text-gray-500">Loading payments...</div>
          ) : payments.length === 0 ? (
            <div className="text-gray-500 text-center py-4 bg-gray-50 rounded">
              No payments yet for this loan.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-red-200">
              <table className="w-full text-sm">
                <thead className="bg-red-100 text-red-900">
                  <tr>
                    <th className="p-2 text-left">#</th>
                    <th className="p-2 text-left">Date</th>
                    <th className="p-2 text-right">Amount</th>
                    <th className="p-2 text-left">Method</th>
                    <th className="p-2 text-left">Reference</th>
                    <th className="p-2 text-center">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p, idx) => (
                    <tr key={p.id} className="border-b border-gray-100 hover:bg-red-50">
                      <td className="p-2">{idx + 1}</td>
                      <td className="p-2 text-xs">
                        {p.created_at ? new Date(p.created_at).toLocaleString() : "—"}
                      </td>
                      <td className="p-2 text-right font-mono">
                        ₱{Number(p.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="p-2">{p.method}</td>
                      <td className="p-2 font-mono text-xs">{p.transaction_reference || "—"}</td>
                      <td className="p-2 text-center">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-xs font-semibold uppercase ${
                            p.status === "completed"
                              ? "bg-green-100 text-green-800"
                              : p.status === "failed"
                              ? "bg-red-100 text-red-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Payment form modal */}
        {showPaymentForm && (
          <PaymentForm
            loanId={loan.id}
            onClose={() => setShowPaymentForm(false)}
            onSuccess={handlePaymentSuccess}
          />
        )}

        {showDisburseConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-sm w-full p-6">
              <h3 className="text-lg font-bold mb-2">Confirm Disbursement</h3>
              {disburseError && (
                <div className="bg-red-100 border border-red-300 text-red-700 rounded px-3 py-2 mb-3 text-sm">
                  {disburseError}
                </div>
              )}
              <p className="text-gray-700 mb-4">
                Disburse loan #{loan.id}? This marks the loan as "active" and the money is now released to the borrower.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setShowDisburseConfirm(false);
                    setDisburseError(null);
                  }}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 rounded"
                  disabled={disbursing}
                >
                  Cancel
                </button>
                <button
                  onClick={handleDisburse}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded disabled:opacity-50"
                  disabled={disbursing}
                >
                  {disbursing ? "Processing..." : "Confirm"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default LoanDetailsPage;