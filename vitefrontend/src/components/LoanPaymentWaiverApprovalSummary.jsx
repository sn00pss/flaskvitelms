import React, { useEffect, useState } from "react";
import api from "../services/api";

function LoanPaymentWaiverApprovalSummary({ waiverId }) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSummary = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/waivers/${waiverId}/approval-summary`);
        setSummary(res.summary || null);
      } catch {
        setSummary(null);
      } finally {
        setLoading(false);
      }
    };
    if (waiverId) fetchSummary();
  }, [waiverId]);

  if (loading) return <div>Loading approval summary...</div>;
  if (!summary) return <div>No approval summary found.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-lg mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Waiver Approval Summary</h2>
      <div>
        Status: <span className="font-semibold">{summary.status}</span>
      </div>
      <div>
        Approved By:{" "}
        <span className="font-semibold">{summary.approved_by || "N/A"}</span>
      </div>
      <div>
        Date:{" "}
        <span className="font-semibold">
          {summary.date ? new Date(summary.date).toLocaleString() : "N/A"}
        </span>
      </div>
      <div>
        Notes: <span className="font-semibold">{summary.notes || "N/A"}</span>
      </div>
    </div>
  );
}

export default LoanPaymentWaiverApprovalSummary;
