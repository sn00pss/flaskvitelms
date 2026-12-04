import React, { useEffect, useState } from "react";
import api from "../services/api";

function UserLoanRepaymentAutoScheduleSummary({ userId }) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSummary = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/users/${userId}/auto-schedule-summary`);
        setSummary(res.summary || null);
      } catch {
        setSummary(null);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, [userId]);

  if (loading) return <div>Loading auto-schedule summary...</div>;
  if (!summary) return <div>No auto-schedule summary found.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-lg mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">
        Auto Repayment Schedule Summary
      </h2>
      <div>
        Status: <span className="font-semibold">{summary.status}</span>
      </div>
      <div>
        Repayment Day:{" "}
        <span className="font-semibold">{summary.repay_day}</span>
      </div>
      <div>
        Last Updated:{" "}
        <span className="font-semibold">
          {summary.updated_at
            ? new Date(summary.updated_at).toLocaleString()
            : "N/A"}
        </span>
      </div>
      <div>
        Notes: <span className="font-semibold">{summary.notes || "N/A"}</span>
      </div>
    </div>
  );
}

export default UserLoanRepaymentAutoScheduleSummary;
