import React, { useEffect, useState } from "react";
import api from "../services/api";

function AdminLoanPortfolioSummary() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSummary = async () => {
      setLoading(true);
      try {
        const res = await api.get("/admin/loan-portfolio-summary");
        setSummary(res.summary || null);
      } catch {
        setSummary(null);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  if (loading) return <div>Loading portfolio summary...</div>;
  if (!summary) return <div>No portfolio summary available.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Loan Portfolio Summary</h2>
      <div>
        Total Loans:{" "}
        <span className="font-semibold">{summary.total_loans}</span>
      </div>
      <div>
        Total Outstanding:{" "}
        <span className="font-semibold">${summary.total_outstanding}</span>
      </div>
      <div>
        Total Paid: <span className="font-semibold">${summary.total_paid}</span>
      </div>
      <div>
        Average Interest Rate:{" "}
        <span className="font-semibold">{summary.avg_interest_rate}%</span>
      </div>
      <div>
        Default Rate:{" "}
        <span className="font-semibold">{summary.default_rate}%</span>
      </div>
    </div>
  );
}

export default AdminLoanPortfolioSummary;
