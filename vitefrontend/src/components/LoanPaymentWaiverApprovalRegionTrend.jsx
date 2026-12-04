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
import analyticsService from "../services/analyticsService";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

function LoanPaymentWaiverApprovalRegionTrend() {
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const trend = await analyticsService.getWaiverApprovalTrend();
        setChartData({
          labels: trend.map((t) => t.month),
          datasets: [
            {
              label: "Waiver Approvals",
              data: trend.map((t) => t.count),
              fill: false,
              borderColor: "rgb(75, 192, 192)",
              tension: 0.1,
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
      <h2 className="text-xl font-bold mb-4">Waiver Approval Trend</h2>
      {loading ? (
        <div>Loading...</div>
      ) : error ? (
        <div className="text-red-500">{error}</div>
      ) : chartData ? (
        <Line data={chartData} />
      ) : (
        <div>No data available.</div>
      )}
    </div>
  );
}

export default LoanPaymentWaiverApprovalRegionTrend;