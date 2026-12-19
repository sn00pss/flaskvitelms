// C:\Users\frban\Documents\SIX3ZERO-LMS\vitefrontend\src\pages\admin\ReportsPage.jsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

const REPORT_TYPES = [
  { key: "loans", label: "Loans Report" },
  { key: "payments", label: "Payments Report" },
];

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "active", label: "Active" },
  { value: "paid", label: "Paid" },
  { value: "rejected", label: "Rejected" },
  { value: "defaulted", label: "Defaulted" },
  { value: "closed", label: "Closed" },
];

export default function ReportsPage() {
  const [reportType, setReportType] = useState("loans");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [status, setStatus] = useState("");
  const [loadingCsv, setLoadingCsv] = useState(false);
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [loadingXlsx, setLoadingXlsx] = useState(false);
  const [error, setError] = useState("");

  const buildQuery = () => {
    const params = new URLSearchParams();
    if (startDate) params.append("start_date", startDate);
    if (endDate) params.append("end_date", endDate);
    if (reportType === "loans" && status) params.append("status", status);
    return params.toString();
  };

  const downloadFile = async (format) => {
    setError("");
    const isPdf = format === "pdf";
    const isXlsx = format === "xlsx";
    isPdf ? setLoadingPdf(true) : isXlsx ? setLoadingXlsx(true) : setLoadingCsv(true);

    try {
      const ext = format;
      const query = buildQuery();
      const url = `/reports/${reportType}.${ext}${query ? `?${query}` : ""}`;

      const res = await api.get(url, { responseType: "blob" });

      // If backend returns JSON error as a blob (401/403/500)
      if (res?.type?.includes("application/json")) {
        const text = await res.text();
        let msg = "Failed to download report.";
        try {
          const parsed = JSON.parse(text);
          msg = parsed.message || parsed.error || msg;
        } catch (_) { /* ignore */ }
        throw new Error(msg);
      }

      const link = document.createElement("a");
      link.href = URL.createObjectURL(res);
      const now = new Date().toISOString().replace(/[:.]/g, "-");
      link.download = `${reportType}_report_${now}.${ext}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
    } catch (err) {
      console.error("Report download error:", err);
      setError(err?.message || "Failed to download report.");
    } finally {
      if (isPdf) setLoadingPdf(false);
      else if (isXlsx) setLoadingXlsx(false);
      else setLoadingCsv(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-lg p-8">
        <div className="mb-4">
          <Link to="/admin" className="text-red-600 hover:text-red-800 font-medium">
            ← Back to Admin
          </Link>
        </div>
        <h1 className="text-3xl font-bold text-red-700 mb-2">Reports &amp; Exports</h1>
        <p className="text-gray-600 mb-6 text-sm">
          Download CSV or PDF reports of loans and payments.
        </p>

        {error && (
          <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-2 rounded mb-4 text-sm" aria-live="polite">
            {error}
          </div>
        )}

        {/* Report Type */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Report Type
          </label>
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="w-full border border-gray-300 rounded p-2"
          >
            {REPORT_TYPES.map((r) => (
              <option key={r.key} value={r.key}>
                {r.label}
              </option>
            ))}
          </select>
        </div>

        {/* Date Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full border border-gray-300 rounded p-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              End Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full border border-gray-300 rounded p-2"
            />
          </div>
        </div>

        {/* Status filter only for loans */}
        {reportType === "loans" && (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Loan Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full border border-gray-300 rounded p-2"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-3 mt-6 flex-wrap">
          <button
            onClick={() => downloadFile("csv")}
            disabled={loadingCsv || loadingPdf || loadingXlsx}
            className="flex-1 min-w-[120px] bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-2 px-4 rounded-lg shadow transition"
          >
            {loadingCsv ? "Generating CSV..." : "Download CSV"}
          </button>
          <button
            onClick={() => downloadFile("xlsx")}
            disabled={loadingCsv || loadingPdf || loadingXlsx}
            className="flex-1 min-w-[120px] bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold py-2 px-4 rounded-lg shadow transition"
          >
            {loadingXlsx ? "Generating XLSX..." : "Download XLSX"}
          </button>
          <button
            onClick={() => downloadFile("pdf")}
            disabled={loadingCsv || loadingPdf || loadingXlsx}
            className="flex-1 min-w-[120px] bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-semibold py-2 px-4 rounded-lg shadow transition"
          >
            {loadingPdf ? "Generating PDF..." : "Download PDF"}
          </button>
        </div>

        <div className="text-xs text-gray-500 mt-6">
          Reports are generated server-side. CSV includes all rows in the selected range; PDF uses a landscape table layout.
        </div>
      </div>
    </div>
  );
}