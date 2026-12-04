import React, { useEffect, useState } from "react";
import api from "../services/api";

function OverdueList() {
  const [overdues, setOverdues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOverdues = async () => {
      setLoading(true);
      try {
        const res = await api.get("/loans/filter?status=overdue");
        setOverdues(res.loans || []);
      } catch {
        setOverdues([]);
      } finally {
        setLoading(false);
      }
    };
    fetchOverdues();
  }, []);

  if (loading) return <div>Loading overdue loans...</div>;
  if (!overdues.length) return <div>No overdue loans found.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-lg mx-auto">
      <h2 className="text-lg font-bold mb-4 text-red-600">Overdue Loans</h2>
      <ul>
        {overdues.map((loan) => (
          <li key={loan.id} className="mb-2">
            <span className="font-semibold">Loan #{loan.id}</span> &mdash;
            <span className="ml-2 text-red-600">${loan.amount}</span> &mdash;
            <span className="ml-2 text-xs text-gray-500">
              Borrower: {loan.borrower_id}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default OverdueList;
