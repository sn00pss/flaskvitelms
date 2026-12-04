import React, { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import loanService from "../services/loanService";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

function LoanAnalyticsChart() {
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        console.debug("Fetching all loans for analytics chart");
        const loans = await loanService.getLoans({}, true);
        const statusCounts = loans.reduce((acc, loan) => {
          acc[loan.status] = (acc[loan.status] || 0) + 1;
          return acc;
        }, {});
        setChartData({
          labels: Object.keys(statusCounts),
          datasets: [
            {
              label: "Loans by Status",
              data: Object.values(statusCounts),
              backgroundColor: [
                "#60a5fa",
                "#f59e42",
                "#ef4444",
                "#10b981",
                "#a78bfa",
              ],
              borderColor: [
                "#3b82f6",
                "#f97316",
                "#dc2626",
                "#059669",
                "#8b5cf6",
              ],
              borderWidth: 1,
            },
          ],
        });
      } catch (err) {
        setError(err.message);
        console.error("Error fetching loans for chart:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto">
      <h2 className="text-lg font-bold mb-4">Loan Analytics</h2>
      {error && <div className="text-red-500 mb-4">{error}</div>}
      {loading ? (
        <div>Loading analytics...</div>
      ) : chartData ? (
        <Bar data={chartData} options={{ responsive: true }} />
      ) : (
        <p>No loan data available.</p>
      )}
    </div>
  );
}

export default LoanAnalyticsChart;