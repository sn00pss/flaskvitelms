import React, { useEffect, useState } from "react";
import api from "../services/api";

function UserLoanRepaymentAutoScheduleDashboard({ userId }) {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSchedules = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/users/${userId}/auto-schedule-dashboard`);
        setSchedules(res.schedules || []);
      } catch {
        setSchedules([]);
      } finally {
        setLoading(false);
      }
    };
    fetchSchedules();
  }, [userId]);

  if (loading) return <div>Loading auto-schedule dashboard...</div>;
  if (!schedules.length) return <div>No auto-schedules found.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-2xl mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">
        Auto Repayment Schedule Dashboard
      </h2>
      <table className="min-w-full border">
        <thead>
          <tr>
            <th>Schedule ID</th>
            <th>Status</th>
            <th>Repayment Day</th>
            <th>Created</th>
            <th>Last Updated</th>
          </tr>
        </thead>
        <tbody>
          {schedules.map((s) => (
            <tr key={s.schedule_id}>
              <td>{s.schedule_id}</td>
              <td>{s.status}</td>
              <td>{s.repay_day}</td>
              <td>
                {s.created_at ? new Date(s.created_at).toLocaleString() : ""}
              </td>
              <td>
                {s.updated_at ? new Date(s.updated_at).toLocaleString() : ""}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default UserLoanRepaymentAutoScheduleDashboard;
