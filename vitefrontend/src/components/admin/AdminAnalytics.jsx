import React, { useEffect, useState } from "react";
import { Doughnut, Bar, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import adminService from "../../services/adminService";

ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const STATUS_COLORS = {
  pending: "rgb(234, 179, 8)",     // yellow
  approved: "rgb(59, 130, 246)",   // blue
  rejected: "rgb(239, 68, 68)",    // red
  active: "rgb(34, 197, 94)",      // green
  paid: "rgb(107, 114, 128)",      // gray
  defaulted: "rgb(153, 27, 27)",   // dark red
  closed: "rgb(75, 85, 99)",       // darker gray
};

function AdminAnalytics({ refreshKey = 0 }) {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await adminService.getAnalyticsSummary();
        setAnalytics(data);
      } catch (err) {
        setError(err.message || "Failed to load analytics");
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [refreshKey]);

  if (loading) {
    return <div className="text-gray-500 p-4">Loading analytics...</div>;
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-300 text-red-700 p-3 rounded text-sm">
        {error}
      </div>
    );
  }

  if (!analytics) return null;

  const totals = analytics.totals || {};
  const statusBreakdown = analytics.status_breakdown || {};
  const monthlyLoans = analytics.monthly_loans || {};
  const monthlyPayments = analytics.monthly_payments || {};
  const topBorrowers = analytics.top_borrowers || [];
  const recentLoans = analytics.recent_loans || [];

  // ---- Doughnut: loan status ----
  const statusLabels = Object.keys(statusBreakdown).filter(
    (k) => statusBreakdown[k].count > 0
  );
  const statusData = statusLabels.map((s) => statusBreakdown[s].count);
  const statusColors = statusLabels.map((s) => STATUS_COLORS[s] || "rgb(156, 163, 175)");

  const doughnutData = {
    labels: statusLabels.map((s) => s.charAt(0).toUpperCase() + s.slice(1)),
    datasets: [
      {
        data: statusData,
        backgroundColor: statusColors,
        borderColor: "#fff",
        borderWidth: 2,
      },
    ],
  };

  // ---- Bar: monthly loans ----
  const sortedMonths = Object.keys(monthlyLoans).sort();
  const barData = {
    labels: sortedMonths,
    datasets: [
      {
        label: "Loans Created",
        data: sortedMonths.map((m) => monthlyLoans[m]),
        backgroundColor: "rgba(59, 130, 246, 0.7)",
        borderColor: "rgb(59, 130, 246)",
        borderWidth: 1,
      },
    ],
  };

  // ---- Line: monthly payments ----
  const paymentMonths = Object.keys(monthlyPayments).sort();
  const lineData = {
    labels: paymentMonths,
    datasets: [
      {
        label: "Payments Received (₱)",
        data: paymentMonths.map((m) => monthlyPayments[m]),
        fill: true,
        backgroundColor: "rgba(34, 197, 94, 0.2)",
        borderColor: "rgb(34, 197, 94)",
        tension: 0.3,
      },
    ],
  };

  // ---- KPI cards ----
  const kpis = [
    {
      label: "Total Loans",
      value: totals.total_loans ?? 0,
      color: "text-gray-900",
    },
    {
      label: "Total Disbursed",
      value: `₱${Number(totals.total_disbursed ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      color: "text-blue-700",
    },
    {
      label: "Total Paid",
      value: `₱${Number(totals.total_paid ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      color: "text-red-700",
    },
    {
      label: "Interest Earned",
      value: `₱${Number(totals.total_interest_earned ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      color: "text-green-700",
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {kpis.map((k) => (
          <div
            key={k.label}
            className="bg-white p-4 rounded-lg shadow border border-red-100"
          >
            <div className="text-xs text-gray-500 uppercase tracking-wide">
              {k.label}
            </div>
            <div className={`text-xl font-bold font-mono ${k.color}`}>
              {k.value}
            </div>
          </div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-lg shadow border border-red-100">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">
            Loan Status Distribution
          </h3>
          {statusLabels.length > 0 ? (
            <div className="h-64 flex items-center justify-center">
              <Doughnut
                data={doughnutData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: "bottom" },
                  },
                }}
              />
            </div>
          ) : (
            <div className="text-gray-500 text-center py-8">No loan data yet</div>
          )}
        </div>

        <div className="bg-white p-4 rounded-lg shadow border border-red-100">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">
            Monthly Loans Created
          </h3>
          {sortedMonths.length > 0 ? (
            <div className="h-64">
              <Bar
                data={barData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    y: { beginAtZero: true, ticks: { stepSize: 1 } },
                  },
                }}
              />
            </div>
          ) : (
            <div className="text-gray-500 text-center py-8">No loans yet</div>
          )}
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="bg-white p-4 rounded-lg shadow border border-red-100">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">
          Monthly Payments Received
        </h3>
        {paymentMonths.length > 0 ? (
          <div className="h-64">
            <Line
              data={lineData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      callback: (v) => `₱${v.toLocaleString()}`,
                    },
                  },
                },
              }}
            />
          </div>
        ) : (
          <div className="text-gray-500 text-center py-8">No payments yet</div>
        )}
      </div>

      {/* Tables row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Top Borrowers */}
        <div className="bg-white p-4 rounded-lg shadow border border-red-100">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">
            Top Borrowers
          </h3>
          {topBorrowers.length === 0 ? (
            <div className="text-gray-500 text-center py-4">No borrowers yet</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 uppercase border-b">
                  <th className="pb-2">#</th>
                  <th className="pb-2">Name</th>
                  <th className="pb-2 text-right">Loans</th>
                  <th className="pb-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {topBorrowers.map((b, i) => (
                  <tr key={b.user_id} className="border-b border-gray-100">
                    <td className="py-2">{i + 1}</td>
                    <td className="py-2">
                      <div className="font-medium">{b.name}</div>
                      <div className="text-xs text-gray-500">{b.email}</div>
                    </td>
                    <td className="py-2 text-right">{b.loan_count}</td>
                    <td className="py-2 text-right font-mono">
                      ₱{Number(b.total_amount).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Recent Loans */}
        <div className="bg-white p-4 rounded-lg shadow border border-red-100">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">
            Recent Loans
          </h3>
          {recentLoans.length === 0 ? (
            <div className="text-gray-500 text-center py-4">No loans yet</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 uppercase border-b">
                  <th className="pb-2">#</th>
                  <th className="pb-2">Borrower</th>
                  <th className="pb-2 text-right">Amount</th>
                  <th className="pb-2 text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentLoans.map((l) => (
                  <tr key={l.id} className="border-b border-gray-100">
                    <td className="py-2 font-medium">{l.id}</td>
                    <td className="py-2">{l.borrower_name}</td>
                    <td className="py-2 text-right font-mono">
                      ₱{Number(l.amount).toLocaleString()}
                    </td>
                    <td className="py-2 text-center">
                      <span
                        className="inline-block px-2 py-0.5 rounded text-xs font-semibold uppercase"
                        style={{
                          backgroundColor: STATUS_COLORS[l.status] || "#9ca3af",
                          color: "#fff",
                        }}
                      >
                        {l.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Portfolio breakdown table */}
      <div className="bg-white p-4 rounded-lg shadow border border-red-100">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">
          Loan Portfolio by Status
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-red-100 text-red-900">
              <tr>
                <th className="p-2 text-left">Status</th>
                <th className="p-2 text-right">Count</th>
                <th className="p-2 text-right">Total Value</th>
                <th className="p-2 text-right">Avg Amount</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(statusBreakdown).map(([status, data]) => {
                const avg = data.count > 0 ? data.value / data.count : 0;
                return (
                  <tr key={status} className="border-b border-gray-100">
                    <td className="p-2">
                      <span
                        className="inline-block px-2 py-0.5 rounded text-xs font-semibold uppercase"
                        style={{
                          backgroundColor: STATUS_COLORS[status] || "#9ca3af",
                          color: "#fff",
                        }}
                      >
                        {status}
                      </span>
                    </td>
                    <td className="p-2 text-right font-mono">{data.count}</td>
                    <td className="p-2 text-right font-mono">
                      ₱{Number(data.value).toLocaleString()}
                    </td>
                    <td className="p-2 text-right font-mono">
                      ₱{Number(avg).toLocaleString()}
                    </td>
                  </tr>
                );
              })}
              <tr className="font-semibold bg-gray-50">
                <td className="p-2">TOTAL</td>
                <td className="p-2 text-right font-mono">
                  {Object.values(statusBreakdown).reduce((s, d) => s + d.count, 0)}
                </td>
                <td className="p-2 text-right font-mono">
                  ₱
                  {Number(
                    Object.values(statusBreakdown).reduce((s, d) => s + d.value, 0)
                  ).toLocaleString()}
                </td>
                <td className="p-2 text-right">—</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminAnalytics;