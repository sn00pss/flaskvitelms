import LoanApplicationForm from "../../components/LoanApplicationForm";
import React, { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { useAuth } from "../../context/AuthContext";
import transactionService from "../../services/transactionService";
import loanService from "../../services/loanService";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

function exportToCSV(rows, filename = "repayment-history.csv") {
  if (!rows || rows.length === 0) {
    console.warn("No data to export for CSV.");
    return;
  }
  const csv = "data:text/csv;charset=utf-8," + rows.map((e) => e.join(",")).join("\n");
  const link = document.createElement("a");
  link.href = encodeURI(csv);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

async function exportToPDF(elementId, filename = "repayment-history.pdf") {
  const input = document.getElementById(elementId);
  if (!input) {
    console.error(`Element with ID '${elementId}' not found for PDF export.`);
    return;
  }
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
    alert("Failed to generate PDF. Please try again.");
  }
}

function UserDashboard() {
  const { user, loading: userLoading } = useAuth();
  const [data, setData] = useState(null);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loanId, setLoanId] = useState(null);
  const [showApplyForm, setShowApplyForm] = useState(false);

  useEffect(() => {
    if (userLoading || !user) return;

    const fetchLoanId = async () => {
      try {
        console.debug("Fetching user loans from /api/loans/my-loans");
        const loans = await loanService.getMyLoans();
        const firstLoanId = loans[0]?.id;
        if (firstLoanId) {
          setLoanId(firstLoanId);
        } else {
          setError("No loans found for this user.");
          setLoadingData(false);
        }
      } catch (err) {
        setError("Failed to fetch loans: " + err.message);
        setLoadingData(false);
      }
    };

    fetchLoanId();
  }, [user, userLoading]);

  const fetchRepaymentHistory = async (loanId, startDate, endDate) => {
    try {
      console.debug("Fetching repayment history for loan:", loanId);
      const transactions = await transactionService.getLoanTransactions(loanId);
      const filteredTransactions = transactions.filter((transaction) => {
        const transactionDate = new Date(transaction.created_at);
        return (
          (!startDate || transactionDate >= new Date(startDate)) &&
          (!endDate || transactionDate <= new Date(endDate))
        );
      });
      const chartData = {
        labels: filteredTransactions.map((t) =>
          new Date(t.created_at).toLocaleString("default", { month: "short", year: "numeric" })
        ),
        datasets: [
          {
            label: "Transaction Amount",
            data: filteredTransactions.map((t) => t.amount),
            fill: false,
            borderColor: "rgb(239, 68, 68)",
            tension: 0.1,
          },
        ],
      };
      const rows = [
        ["Date", "Amount", "Type", "Reference"],
        ...filteredTransactions.map((t) => [
          t.created_at,
          t.amount,
          t.transaction_type,
          t.reference,
        ]),
      ];
      const due = {
        isDueSoon: filteredTransactions.some(
          (t) =>
            t.transaction_type === "payment" &&
            new Date(t.created_at) < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        ),
        dueDate: filteredTransactions.find((t) => t.transaction_type === "payment")?.created_at || null,
      };
      return { chartData, rows, due };
    } catch (error) {
      throw new Error(error.message || "Failed to fetch repayment history");
    }
  };

  useEffect(() => {
    if (!loanId) return;

    const fetchData = async () => {
      setLoadingData(true);
      setError(null);
      try {
        const res = await fetchRepaymentHistory(loanId, startDate, endDate);
        setData(res);
      } catch (err) {
        const errorMessage = err.message || "Unknown error";
        setError("Failed to fetch repayment history: " + errorMessage);
        console.error("Fetch repayment history error:", err);
      } finally {
        setLoadingData(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => {
      clearInterval(interval);
    };
  }, [loanId, startDate, endDate]);

  return (
    <div className="flex flex-col items-center min-h-screen bg-gray-100 p-4">
      <div className="floating-container w-full max-w-4xl bg-red-50 p-8 rounded-lg shadow-lg relative">
        <h1 className="text-3xl font-bold text-red-600 mb-6">User Dashboard</h1>
        {data?.due?.isDueSoon && (
          <div className="bg-yellow-100 text-yellow-800 p-3 rounded mb-4" role="alert">
            Reminder: You have a payment due on {data.due.dueDate}.
          </div>
        )}

        {error && <div className="text-red-500 text-sm mb-4">{error}</div>}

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
          <div className="flex gap-2">
            {data?.rows && (
              <>
                <button
                  onClick={() => exportToCSV(data.rows)}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded"
                  aria-label="Export repayment history as CSV"
                  disabled={loadingData}
                >
                  Export CSV
                </button>
                <button
                  onClick={() => exportToPDF("repayment-history-chart")}
                  className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded"
                  aria-label="Export repayment history as PDF"
                  disabled={loadingData}
                >
                  Export PDF
                </button>
              </>
            )}
            <button
              onClick={() => setShowApplyForm(true)}
              className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded"
            >
              + Apply for Loan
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
        <div className="reflection"></div>
        {showApplyForm && (
          <LoanApplicationForm
            onClose={() => setShowApplyForm(false)}
            onSuccess={() => setShowApplyForm(false)}
          />
        )}
      </div>
    </div>
  );
}

export default UserDashboard;