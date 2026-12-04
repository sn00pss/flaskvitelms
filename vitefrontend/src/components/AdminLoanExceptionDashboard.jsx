import React, { useEffect, useState } from "react";
import api from "../services/api";

function AdminLoanExceptionDashboard() {
  const [exceptions, setExceptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExceptions = async () => {
      setLoading(true);
      try {
        const res = await api.get("/exceptions/dashboard");
        setExceptions(res.exceptions || []);
      } catch {
        setExceptions([]);
      } finally {
        setLoading(false);
      }
    };
    fetchExceptions();
  }, []);

  if (loading) return <div>Loading exception dashboard...</div>;
  if (!exceptions.length) return <div>No exceptions found.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-2xl mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Loan Exception Dashboard</h2>
      <table className="min-w-full border">
        <thead>
          <tr>
            <th>Exception ID</th>
            <th>Loan ID</th>
            <th>Type</th>
            <th>Status</th>
            <th>Reported By</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {exceptions.map((e) => (
            <tr key={e.exception_id}>
              <td>{e.exception_id}</td>
              <td>{e.loan_id}</td>
              <td>{e.type}</td>
              <td>{e.status}</td>
              <td>{e.reported_by}</td>
              <td>{e.date ? new Date(e.date).toLocaleString() : ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AdminLoanExceptionDashboard;
