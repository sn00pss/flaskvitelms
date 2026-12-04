import React, { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import api from "../services/api";

// For CSV export
function exportToCSV(rows, filename = "repayment-history.csv") {
  const csv =
    "data:text/csv;charset=utf-8," + rows.map((e) => e.join(",")).join("\n");
  const link = document.createElement("a");
  link.href = encodeURI(csv);
  link.download = filename;
  link.click();
}

function UserLoanRepaymentHistoryChart({ userId }) {
  const [data, setData] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [due, setDue] = useState(null);

  // Fetch repayment data with filters and polling for real-time updates
  useEffect(() => {
    let isMounted = true;
    const fetchData = () => {
      api
        .get(`/users/${userId}/repayment-history`, {
          params: { start: startDate, end: endDate },
        })
        .then((res) => {
          if (isMounted) setData(res.data);
        });
      api.get(`/users/${userId}/next-due-payment`).then((res) => {
        if (isMounted) setDue(res.data);
      });
    };
    fetchData();
    const interval = setInterval(fetchData, 30000); // Poll every 30s
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [userId, startDate, endDate]);

  // Accessibility: aria-labels and roles
  return (
    <div
      className="bg-white rounded shadow p-4 mb-4"
      aria-label="Repayment History Chart"
    >
      <h2 className="text-lg font-bold mb-2">Repayment History</h2>
      {/* Notification for due payments */}
      {due && due.isDueSoon && (
        <div
          className="bg-yellow-100 text-yellow-800 p-3 rounded mb-4"
          role="alert"
        >
          Reminder: You have a payment due on {due.dueDate}.
        </div>
      )}
      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-2 mb-2">
        <label>
          Start Date:
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="ml-2"
          />
        </label>
        <label>
          End Date:
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="ml-2"
          />
        </label>
        {/* Export CSV Button */}
        {data && data.rows && (
          <button
            onClick={() => exportToCSV(data.rows)}
            className="bg-blue-500 text-white px-3 py-1 rounded"
            aria-label="Export repayment history as CSV"
          >
            Export CSV
          </button>
        )}
      </div>
      {/* Chart */}
      <div className="w-full overflow-x-auto">
        {data ? (
          <Line key={JSON.stringify(data.chartData)} data={data.chartData} />
        ) : (
          <div>Loading...</div>
        )}
      </div>
    </div>
  );
}

export default UserLoanRepaymentHistoryChart;
