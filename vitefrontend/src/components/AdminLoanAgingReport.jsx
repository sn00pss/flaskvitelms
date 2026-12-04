import React, { useEffect, useState } from "react";
import api from "../services/api";

function AdminLoanAgingReport() {
  const [report, setReport] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      setLoading(true);
      try {
        const res = await api.get("/admin/loan-aging-report");
        setReport(res.report || []);
      } catch {
        setReport([]);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, []);

  if (loading) return <div>Loading aging report...</div>;
  if (!report.length) return <div>No aging data available.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-2xl mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Loan Aging Report</h2>
      <table className="min-w-full border">
        <thead>
          <tr>
            <th>Loan ID</th>
            <th>Borrower</th>
            <th>Status</th>
            <th>Outstanding</th>
            <th>Days Overdue</th>
          </tr>
        </thead>
        <tbody>
          {report.map((row) => (
            <tr key={row.loan_id}>
              <td>{row.loan_id}</td>
              <td>{row.borrower}</td>
              <td>{row.status}</td>
              <td>${row.outstanding}</td>
              <td>{row.days_overdue}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AdminLoanAgingReport;
