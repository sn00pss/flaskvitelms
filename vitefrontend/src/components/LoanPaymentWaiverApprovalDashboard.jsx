import React, { useEffect, useState } from "react";
import api from "../services/api";

function LoanPaymentWaiverApprovalDashboard() {
  const [waivers, setWaivers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWaivers = async () => {
      setLoading(true);
      try {
        const res = await api.get("/waivers/approval-dashboard");
        setWaivers(res.waivers || []);
      } catch {
        setWaivers([]);
      } finally {
        setLoading(false);
      }
    };
    fetchWaivers();
  }, []);

  if (loading) return <div>Loading waiver approval dashboard...</div>;
  if (!waivers.length) return <div>No waivers pending approval.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-2xl mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Waiver Approval Dashboard</h2>
      <table className="min-w-full border">
        <thead>
          <tr>
            <th>Waiver ID</th>
            <th>Payment ID</th>
            <th>Status</th>
            <th>Requested By</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {waivers.map((w) => (
            <tr key={w.waiver_id}>
              <td>{w.waiver_id}</td>
              <td>{w.payment_id}</td>
              <td>{w.status}</td>
              <td>{w.requested_by}</td>
              <td>{w.date ? new Date(w.date).toLocaleString() : ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default LoanPaymentWaiverApprovalDashboard;
