import React, { useEffect, useState } from "react";
import loanService from "../services/loanService";

function RepaymentScheduleTable({ loanId }) {
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSchedule = async () => {
      setLoading(true);
      try {
        const res = await loanService.getRepaymentSchedule(loanId);
        setSchedule(res || []);
      } catch {
        setSchedule([]);
      } finally {
        setLoading(false);
      }
    };
    if (loanId) fetchSchedule();
  }, [loanId]);

  if (loading) return <div>Loading repayment schedule...</div>;
  if (!schedule.length) return <div>No repayment schedule found.</div>;

  return (
    <table className="min-w-full border mt-4">
      <thead>
        <tr>
          <th>Month</th>
          <th>Due Date</th>
          <th>Amount Due</th>
        </tr>
      </thead>
      <tbody>
        {schedule.map((row) => (
          <tr key={row.month}>
            <td>{row.month}</td>
            <td>{row.due_date}</td>
            <td>${row.amount_due}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default RepaymentScheduleTable;
