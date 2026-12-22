// C:\Users\frban\Documents\SIX3ZERO-LMS\vitefrontend\src\pages\borrowers\BorrowersPage.jsx
import React, { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import borrowerService from "../../services/borrowerService";

export default function BorrowersPage() {
  const navigate = useNavigate();
  const [borrowers, setBorrowers] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exportingCsv, setExportingCsv] = useState(false);
  const [exportingXlsx, setExportingXlsx] = useState(false);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    q: "",
    last_loan_status: "",
    restricted: "",
    active: "",
    created_from: "",
    created_to: "",
    has_loans: "",
  });

  const fetchBorrowers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await borrowerService.list({ ...filters, page });
      setBorrowers(res.borrowers || []);
      setPagination(res.pagination || {});
    } catch (err) {
      setError(err?.message || "Failed to load borrowers");
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    fetchBorrowers();
  }, [fetchBorrowers]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchBorrowers();
  };

  const handleExportCsv = async () => {
    setExportingCsv(true);
    setError("");
    try {
      const blob = await borrowerService.exportCSV(filters);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const now = new Date().toISOString().replace(/[:.]/g, "-");
      link.download = `borrowers_export_${now}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err?.message || "CSV export failed");
    } finally {
      setExportingCsv(false);
    }
  };

  const handleExportXlsx = async () => {
    setExportingXlsx(true);
    setError("");
    try {
      const blob = await borrowerService.exportXLSX(filters);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const now = new Date().toISOString().replace(/[:.]/g, "-");
      link.download = `borrowers_export_${now}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err?.message || "XLSX export failed");
    } finally {
      setExportingXlsx(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-xl p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-4xl font-bold text-red-700 tracking-tight">Borrowers</h1>
          <div className="flex gap-2">
            <button
              onClick={handleExportCsv}
              disabled={exportingCsv || loading}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded font-medium text-sm"
            >
              {exportingCsv ? "Exporting CSV..." : "Export CSV"}
            </button>
            <button
              onClick={handleExportXlsx}
              disabled={exportingXlsx || loading}
              className="bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white px-4 py-2 rounded font-medium text-sm"
            >
              {exportingXlsx ? "Exporting XLSX..." : "Export XLSX"}
            </button>
            <button
              onClick={() => navigate("/borrowers/new")}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded font-medium"
            >
              + New Borrower
            </button>
          </div>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2 mb-4">
          <input
            type="text"
            value={filters.q}
            onChange={(e) => setFilters({ ...filters, q: e.target.value })}
            placeholder="Search by name, number, mobile, email, address..."
            className="flex-1 p-2 border border-gray-300 rounded"
          />
          <button type="submit" className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded">
            Search
          </button>
          {filters.q && (
            <button
              type="button"
              onClick={() => { setFilters({ ...filters, q: "" }); setPage(1); }}
              className="bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded text-sm"
            >
              Clear
            </button>
          )}
        </form>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4 bg-gray-50 p-4 rounded">
          <select
            value={filters.last_loan_status}
            onChange={(e) => setFilters({ ...filters, last_loan_status: e.target.value })}
            className="p-2 border rounded"
          >
            <option value="">Any loan status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="active">Active</option>
            <option value="paid">Paid</option>
            <option value="rejected">Rejected</option>
            <option value="defaulted">Defaulted</option>
            <option value="closed">Closed</option>
          </select>
          <select
            value={filters.restricted}
            onChange={(e) => setFilters({ ...filters, restricted: e.target.value })}
            className="p-2 border rounded"
          >
            <option value="">Any restriction</option>
            <option value="true">Restricted only</option>
            <option value="false">Not restricted</option>
          </select>
          <input
            type="date"
            value={filters.created_from}
            onChange={(e) => setFilters({ ...filters, created_from: e.target.value })}
            placeholder="Created from"
            className="p-2 border rounded"
          />
          <input
            type="date"
            value={filters.created_to}
            onChange={(e) => setFilters({ ...filters, created_to: e.target.value })}
            placeholder="Created to"
            className="p-2 border rounded"
          />
          <select
            value={filters.has_loans}
            onChange={(e) => setFilters({ ...filters, has_loans: e.target.value })}
            className="p-2 border rounded"
          >
            <option value="">With or without loans</option>
            <option value="true">Has loans</option>
            <option value="false">No loans yet</option>
          </select>
          <button
            onClick={() => setFilters({ q: "", last_loan_status: "", restricted: "", active: "", created_from: "", created_to: "", has_loans: "" })}
            className="bg-gray-200 hover:bg-gray-300 px-3 py-2 rounded text-sm"
          >
            Clear all filters
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-2 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-gray-500 p-4">Loading borrowers...</div>
        ) : borrowers.length === 0 ? (
          <div className="text-gray-500 p-8 text-center bg-gray-50 rounded">
            No borrowers found. Click "+ New Borrower" to add one.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-lg border border-red-200">
              <table className="w-full text-sm">
                <thead className="bg-red-100 text-red-900">
                  <tr>
                    <th className="p-2 text-left">#</th>
                    <th className="p-2 text-left">Borrower #</th>
                    <th className="p-2 text-left">Name</th>
                    <th className="p-2 text-left">Mobile</th>
                    <th className="p-2 text-left">Email</th>
                    <th className="p-2 text-left">Status</th>
                    <th className="p-2 text-left">Last Loan</th>
                    <th className="p-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {borrowers.map((b, idx) => (
                    <tr key={b.id} className="border-b border-gray-100 hover:bg-red-50">
                      <td className="p-2">{(page - 1) * 20 + idx + 1}</td>
                      <td className="p-2 font-mono text-xs">{b.borrower_number}</td>
                      <td className="p-2 font-medium">
                        {b.display_name}
                      </td>
                      <td className="p-2">{b.mobile || "—"}</td>
                      <td className="p-2">{b.email || "—"}</td>
                      <td className="p-2">
                        {b.is_active === false ? (
                          <span className="inline-block px-2 py-0.5 rounded text-xs font-semibold bg-gray-200 text-gray-700">INACTIVE</span>
                        ) : b.is_restricted ? (
                          <span className="inline-block px-2 py-0.5 rounded text-xs font-semibold bg-red-100 text-red-800">RESTRICTED</span>
                        ) : (
                          <span className="inline-block px-2 py-0.5 rounded text-xs font-semibold bg-green-100 text-green-800">ACTIVE</span>
                        )}
                      </td>
                      <td className="p-2 text-xs">{b.last_loan_status || "—"}</td>
                      <td className="p-2 text-right">
                        <Link
                          to={`/borrowers/${b.id}`}
                          className="text-red-600 hover:text-red-800 font-medium"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between mt-4 text-sm">
              <div className="text-gray-600">
                Page {pagination.current_page || 1} of {pagination.pages || 1} — Total: {pagination.total || 0}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1 || loading}
                  className="px-3 py-1 rounded bg-gray-200 hover:bg-gray-300 disabled:opacity-50"
                >
                  ← Prev
                </button>
                <button
                  onClick={() => setPage((p) => p + 1)}
                  disabled={page >= (pagination.pages || 1) || loading}
                  className="px-3 py-1 rounded bg-gray-200 hover:bg-gray-300 disabled:opacity-50"
                >
                  Next →
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}