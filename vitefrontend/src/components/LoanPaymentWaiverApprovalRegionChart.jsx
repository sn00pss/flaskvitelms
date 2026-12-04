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
import analyticsService from "../services/analyticsService";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

function LoanPaymentWaiverApprovalRegionChart() {
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const chart = await analyticsService.getWaiverApprovalChart();
        setChartData({
          labels: chart.map((c) => c.region),
          datasets: [
            {
              label: "Waiver Approvals",
              data: chart.map((c) => c.count),
              backgroundColor: "rgb(255, 99, 132)",
            },
          ],
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="floating-container p-4">
      <h2 className="text-xl font-bold mb-4">Waiver Approval Chart</h2>
      {loading ? (
        <div>Loading...</div>
      ) : error ? (
        <div className="text-red-500">{error}</div>
      ) : chartData ? (
        <Bar data={chartData} />
      ) : (
        <div>No data available.</div>
      )}
    </div>
  );
}

export default LoanPaymentWaiverApprovalRegionChart;