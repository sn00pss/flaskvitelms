import React, { useEffect, useState } from "react";
import api from "../services/api";

function AdminLoanWriteOffSummary() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSummary = async () => {
      setLoading(true);
      try {
        const res = await api.get("/admin/loan-writeoff-summary");
        setSummary(res.summary || null);
      } catch {
        setSummary(null);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  if (loading) return <div>Loading write-off summary...</div>;
  if (!summary) return <div>No write-off summary available.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Loan Write-Off Summary</h2>
      <div>
        Total Written Off:{" "}
        <span className="font-semibold">${summary.total_written_off}</span>
      </div>
      <div>
        Number of Loans:{" "}
        <span className="font-semibold">{summary.loan_count}</span>
      </div>
      <div>
        Average Write-Off Amount:{" "}
        <span className="font-semibold">${summary.avg_write_off}</span>
      </div>
      <div>
        Write-Off Rate:{" "}
        <span className="font-semibold">{summary.write_off_rate}%</span>
      </div>
    </div>
  );
}

export default AdminLoanWriteOffSummary;
