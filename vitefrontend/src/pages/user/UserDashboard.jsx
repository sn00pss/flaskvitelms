import React, { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { useAuth } from "../../context/AuthContext";
import { Link } from "react-router-dom";
import transactionService from "../../services/transactionService";
import loanService from "../../services/loanService";
import LoanApplicationForm from "../../components/LoanApplicationForm";
import RepaymentScheduleTable from "../../components/RepaymentScheduleTable";
import BalanceChart from "../../components/BalanceChart";
import LoanSummaryStats from "../../components/LoanSummaryStats";
import PaymentForm from "../../components/PaymentForm";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

function exportToCSV(rows, filename = "repayment-history.csv") {
  if (!rows || rows.length === 0) return;
  const csv =
    "data:text/csv;charset=utf-8," +
    rows.map((e) => e.join(",")).join("\n");
  const link = document.createElement("a");
  link.href = encodeURI(csv);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

async function exportToPDF(elementId, filename = "repayment-history.pdf") {
  const input = document.getElementById(elementId);
  if (!input) return;
  try {
    const canvas = await html2canvas(input, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save(filename);
  } catch (error) {
    console.error("Error generating PDF:", error);
  }
}

function UserDashboard() {
  const { user, loading: userLoading } = useAuth();

  const [data, setData] = useState(null);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [loans, setLoans] = useState([]);
  const [loanId, setLoanId] = useState(null);
  const [schedule, setSchedule] = useState([]);
  const [loadingSchedule, setLoadingSchedule] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState(null);

  const [showApplyForm, setShowApplyForm] = useState(false);
  const [showPaymentForm, setShowPaymentForm] = useState(false);

  useEffect(() => {
    if (userLoading || !user) return;
    const fetchLoans = async () => {
      try {
        const loans = await loanService.getMyLoans();
        setLoans(loans);
        if (loans.length > 0) {
          setLoanId(loans[0].id);
          setSelectedLoan(loans[0]);
        } else {
          setError("No loans found for this user.");
          setLoadingData(false);
        }
      } catch (err) {
        setError("Failed to fetch loans: " + err.message);
        setLoadingData(false);
      }
    };
    fetchLoans();
  }, [user, userLoading]);

  useEffect(() => {
    if (!loanId) return;
    const fetchSchedule = async () => {
      setLoadingSchedule(true);
      try {
        const sched = await loanService.getRepaymentSchedule(loanId);
        setSchedule(sched);
      } catch (err) {
        console.error("Failed to fetch schedule:", err);
        setSchedule([]);
      } finally {
        setLoadingSchedule(false);
      }
    };
    fetchSchedule();
  }, [loanId]);

  const fetchRepaymentHistory = async (loanId, startDate, endDate) => {
    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      setError("Start date must be before end date");
      return { chartData: { labels: [], datasets: [] }, rows: [] };
    }

    try {
      const transactions = await transactionService.getLoanTransactions(loanId);
      const filtered = transactions.filter((t) => {
        const d = new Date(t.created_at);
        return (
          (!startDate || d >= new Date(startDate)) &&
          (!endDate || d <= new Date(endDate))
        );
      });
      const chartData = {
        labels: filtered.map((t) =>
          new Date(t.created_at).toLocaleString("default", {
            month: "short",
            year: "numeric",
          })
        ),
        datasets: [
          {
            label: "Transaction Amount",
            data: filtered.map((t) => t.amount),
            fill: false,
            borderColor: "rgb(239, 68, 68)",
            tension: 0.1,
          },
        ],
      };
      const rows = [
        ["Date", "Amount", "Type", "Reference"],
        ...filtered.map((t) => [
          t.created_at,
          t.amount,
          t.transaction_type,
          t.reference,
        ]),
      ];
      return { chartData, rows };
    } catch (error) {
      throw new Error(error.message || "Failed to fetch repayment history");
    }
  };

  // ✅ REMOVED 30-second polling — replaced with manual refresh
  useEffect(() => {
    if (!loanId) return;
    const fetchData = async () => {
      setLoadingData(true);
      setError(null);
      try {
        const res = await fetchRepaymentHistory(loanId, startDate, endDate);
        setData(res);
      } catch (err) {
        setError("Failed to fetch repayment history: " + err.message);
      } finally {
        setLoadingData(false);
      }
    };
    fetchData();
    // ❌ REMOVED: const interval = setInterval(fetchData, 30000);
    // ❌ REMOVED: return () => clearInterval(interval);
  }, [loanId, startDate, endDate]);

  // Manual refresh handler
  const handleRefresh = async () => {
    if (!loanId) return;
    setLoadingData(true);
    try {
      const res = await fetchRepaymentHistory(loanId, startDate, endDate);
      setData(res);
    } catch (err) {
      setError("Failed to refresh: " + err.message);
    } finally {
      setLoadingData(false);
    }
  };

  const handleLoanChange = (e) => {
    const id = Number(e.target.value);
    setLoanId(id);
    setSelectedLoan(loans.find((l) => l.id === id) || null);
  };

  const handleApplySuccess = async () => {
    setShowApplyForm(false);
    try {
      const updated = await loanService.getMyLoans();
      setLoans(updated);
      if (updated.length > 0) {
        // Prefer the newest loan (highest id)
        const newest = updated.reduce((a, b) => (b.id > a.id ? b : a));
        setLoanId(newest.id);
        setSelectedLoan(newest);
      }
    } catch (err) {
      console.error("Failed to refresh loans after apply:", err);
    }
  };

  const handlePaymentSuccess = async (payment) => {
    setShowPaymentForm(false);
    if (loanId) {
      try {
        // Refresh repayment history
        const res = await fetchRepaymentHistory(loanId, startDate, endDate);
        setData(res);

        // ✅ Refresh the loans list + selectedLoan so balance/status update in real-time
        const updatedLoans = await loanService.getMyLoans();
        setLoans(updatedLoans);
        const updatedSelected = updatedLoans.find((l) => l.id === loanId) || null;
        setSelectedLoan(updatedSelected);

        // Refresh schedule too (in case status flipped to paid)
        const sched = await loanService.getRepaymentSchedule(loanId);
        setSchedule(sched);
      } catch (err) {
        console.error("Failed to refresh after payment:", err);
      }
    }
  };

  return (
    <div className="flex flex-col items-center min-h-screen bg-gray-100 p-4">
      <div className="floating-container w-full max-w-4xl bg-red-50 p-8 rounded-lg shadow-lg relative">
        <h1 className="text-3xl font-bold text-red-600 mb-6">User Dashboard</h1>

        {error && <div className="text-red-500 text-sm mb-4">{error}</div>}

        {loans.length > 1 && (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select Loan
            </label>
            <select
              value={loanId ?? ""}
              onChange={handleLoanChange}
              className="w-full md:w-auto p-2 border border-red-300 rounded bg-white"
            >
              {loans.map((l) => (
                <option key={l.id} value={l.id}>
                  Loan #{l.id} — ₱{Number(l.amount).toLocaleString()} (
                  {l.term_months} mo, {l.interest_rate}%)
                </option>
              ))}
            </select>
          </div>
        )}

        <LoanSummaryStats schedule={schedule} loan={selectedLoan} />

        <div className="mb-6">
          <h2 className="text-xl font-bold text-red-700 mb-2">
            Repayment Schedule
          </h2>
          <RepaymentScheduleTable schedule={schedule} loading={loadingSchedule} />
        </div>

        {schedule.length > 0 && (
          <div className="mb-6">
            <BalanceChart schedule={schedule} />
          </div>
        )}

        {/* ---- Actions row ---- */}
        <div className="flex flex-col md:flex-row gap-2 mb-2 items-center justify-between">
          <div className="flex gap-4 mb-4 md:mb-0">
            <label className="flex items-center">
              Start Date:
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="ml-2 p-1 border rounded"
              />
            </label>
            <label className="flex items-center">
              End Date:
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="ml-2 p-1 border rounded"
              />
            </label>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={handleRefresh}
              className="bg-gray-500 hover:bg-gray-600 text-white px-3 py-1 rounded"
              disabled={loadingData}
            >
              {loadingData ? "Refreshing..." : "Refresh"}
            </button>
            {data?.rows && (
              <>
                <button
                  onClick={() => exportToCSV(data.rows)}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded"
                  disabled={loadingData}
                >
                  Export CSV
                </button>
                <button
                  onClick={() => exportToPDF("repayment-history-chart")}
                  className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded"
                  disabled={loadingData}
                >
                  Export PDF
                </button>
              </>
            )}
            {loanId && (
              <button
                onClick={() => setShowPaymentForm(true)}
                className="bg-orange-600 hover:bg-orange-700 text-white px-3 py-1 rounded"
              >
                Make Payment
              </button>
            )}
            {loanId && (
              <Link
                to={`/loans/${loanId}`}
                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded"
              >
                View Full Details →
              </Link>
            )}
            <button
              onClick={() => setShowApplyForm(true)}
              className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded"
            >
              Apply for Loan
            </button>
          </div>
        </div>

        <div id="repayment-history-chart" className="w-full overflow-x-auto">
          {loadingData ? (
            <div>Loading repayment data...</div>
          ) : data && data.chartData ? (
            <Line data={data.chartData} />
          ) : (
            <div>No repayment history available.</div>
          )}
        </div>

        {showApplyForm && (
          <LoanApplicationForm
            onClose={() => setShowApplyForm(false)}
            onSuccess={handleApplySuccess}
          />
        )}

        {showPaymentForm && loanId && (
          <PaymentForm
            loanId={loanId}
            onClose={() => setShowPaymentForm(false)}
            onSuccess={handlePaymentSuccess}
          />
        )}
      </div>
    </div>
  );
}

export default UserDashboard;