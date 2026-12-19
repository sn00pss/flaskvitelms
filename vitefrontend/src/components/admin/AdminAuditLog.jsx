// C:\Users\frban\Documents\SIX3ZERO-LMS\vitefrontend\src\components\admin\AdminAuditLog.jsx
import React, { useState, useEffect, useCallback } from "react";
import adminService from "../../services/adminService";
import api from "../../services/api";

const ACTION_COLORS = {
  user_registered: "bg-blue-100 text-blue-800",
  user_role_changed: "bg-purple-100 text-purple-800",
  user_deactivated: "bg-red-100 text-red-800",
  user_activated: "bg-green-100 text-green-800",
  loan_created: "bg-blue-100 text-blue-800",
  loan_approved: "bg-green-100 text-green-800",
  loan_rejected: "bg-red-100 text-red-800",
  loan_disbursed: "bg-teal-100 text-teal-800",
  loan_status_changed: "bg-yellow-100 text-yellow-800",
  payment_created: "bg-orange-100 text-orange-800",
  webhook_processed: "bg-gray-100 text-gray-800",
};

const ACTION_LABELS = {
  user_registered: "User Registered",
  user_role_changed: "Role Changed",
  user_deactivated: "User Deactivated",
  user_activated: "User Activated",
  loan_created: "Loan Created",
  loan_approved: "Loan Approved",
  loan_rejected: "Loan Rejected",
  loan_disbursed: "Loan Disbursed",
  loan_status_changed: "Loan Status Changed",
  payment_created: "Payment Created",
  webhook_processed: "Webhook Processed",
};

function AdminAuditLog({ refreshKey = 0 }) {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [actionFilter, setActionFilter] = useState("");
  const [userFilter, setUserFilter] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const handleDownloadCsv = async () => {
    setDownloadError("");
    setDownloading(true);
    try {
      const params = new URLSearchParams();
      if (startDate) params.append("start_date", startDate);
      if (endDate) params.append("end_date", endDate);
      if (actionFilter) params.append("action", actionFilter);
      if (userFilter) params.append("user_id", userFilter);
      const qs = params.toString();
      const url = `/reports/audit-log.csv${qs ? `?${qs}` : ""}`;
      const res = await api.get(url, {
        responseType: "blob",
      });

      if (res?.type?.includes("application/json")) {
        const text = await res.text();
        let msg = "Failed to download audit log.";
        try {
          const parsed = JSON.parse(text);
          msg = parsed.message || parsed.error || msg;
        } catch (_) { /* ignore */ }
        throw new Error(msg);
      }

      const link = document.createElement("a");
      link.href = URL.createObjectURL(res);
      const now = new Date().toISOString().replace(/[:.]/g, "-");
      link.download = `audit_log_report_${now}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
    } catch (err) {
      console.error("Audit CSV download error:", err);
      setDownloadError(err?.message || "Failed to download audit log.");
    } finally {
      setDownloading(false);
    }
  };

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.getAuditLog(
        page,
        20,
        actionFilter || null,
        userFilter || null
      );
      setLogs(res.logs || []);
      setPagination(res.pagination || {});
    } catch (err) {
      setError(err.message || "Failed to load audit logs");
    } finally {
      setLoading(false);
    }
  }, [page, actionFilter, userFilter]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs, refreshKey]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [actionFilter, userFilter]);

  const formatDetails = (details) => {
    if (!details) return "—";
    try {
      const parsed = JSON.parse(details);
      if (typeof parsed === "object" && parsed !== null) {
        return Object.entries(parsed)
          .map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : v}`)
          .join(", ");
      }
      return String(parsed);
    } catch {
      return details;
    }
  };

  const formatDate = (iso) => {
    if (!iso) return "—";
    try {
      return new Date(iso).toLocaleString();
    } catch {
      return iso;
    }
  };

  return (
    <div>
      {/* CSV export row */}
      <div className="flex justify-end items-center flex-wrap gap-2 mb-3">
        <label className="text-sm mr-2">
          From:
          <input
            type="date"
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              if (downloadError) setDownloadError("");
            }}
            className="ml-1 border rounded px-2 py-1"
          />
        </label>
        <label className="text-sm mr-2">
          To:
          <input
            type="date"
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value);
              if (downloadError) setDownloadError("");
            }}
            className="ml-1 border rounded px-2 py-1"
          />
        </label>
        <button
          onClick={handleDownloadCsv}
          disabled={downloading}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded text-sm font-medium"
        >
          {downloading ? "Generating CSV..." : "Download Audit CSV"}
        </button>
      </div>

      <div className="text-xs text-gray-500 mb-3">
        Export honours the date range and the action/user filters below.
      </div>

      {downloadError && (
        <div className="bg-red-50 border border-red-300 text-red-700 px-3 py-2 rounded mb-3 text-sm">
          {downloadError}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-4 items-center">
        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="p-2 border rounded bg-white"
        >
          <option value="">All Actions</option>
          {Object.entries(ACTION_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>

        <input
          type="number"
          min="1"
          placeholder="User ID (optional)"
          value={userFilter}
          onChange={(e) => setUserFilter(e.target.value)}
          className="p-2 border rounded w-40"
        />

        <button
          onClick={fetchLogs}
          className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded"
          disabled={loading}
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-300 text-red-700 rounded px-4 py-2 mb-4 text-sm">
          {error}
        </div>
      )}

      {loading && logs.length === 0 ? (
        <div className="text-gray-500 p-4">Loading audit logs...</div>
      ) : logs.length === 0 ? (
        <div className="text-gray-500 p-4 text-center bg-gray-50 rounded">
          No audit logs match the current filters.
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-red-200">
            <table className="w-full text-sm">
              <thead className="bg-red-100 text-red-900">
                <tr>
                  <th className="p-2 text-left">#</th>
                  <th className="p-2 text-left">User</th>
                  <th className="p-2 text-left">Action</th>
                  <th className="p-2 text-left">Details</th>
                  <th className="p-2 text-left">Time</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => {
                  const actionClass =
                    ACTION_COLORS[log.action] || "bg-gray-100 text-gray-800";
                  return (
                    <tr
                      key={log.id}
                      className="border-b border-gray-100 hover:bg-red-50"
                    >
                      <td className="p-2 font-medium">{log.id}</td>
                      <td className="p-2">
                        {log.user_id ? `User #${log.user_id}` : "System"}
                      </td>
                      <td className="p-2">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-xs font-semibold uppercase ${actionClass}`}
                        >
                          {ACTION_LABELS[log.action] || log.action}
                        </span>
                      </td>
                      <td className="p-2 text-gray-600 text-xs max-w-md">
                        <div className="truncate" title={formatDetails(log.details)}>
                          {formatDetails(log.details)}
                        </div>
                      </td>
                      <td className="p-2 text-gray-600 text-xs whitespace-nowrap">
                        {formatDate(log.created_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between mt-4 text-sm">
            <div className="text-gray-600">
              Page {pagination.current_page || 1} of {pagination.pages || 1} —
              Total: {pagination.total || 0} logs
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={!pagination.has_prev || loading}
                className="px-3 py-1 rounded bg-gray-200 hover:bg-gray-300 disabled:opacity-50"
              >
                ← Prev
              </button>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={!pagination.has_next || loading}
                className="px-3 py-1 rounded bg-gray-200 hover:bg-gray-300 disabled:opacity-50"
              >
                Next →
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default AdminAuditLog;