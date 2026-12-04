import React, { useEffect, useState } from "react";
import Calendar from "react-calendar";
import api from "../services/api";

function LoanPaymentWaiverApprovalCalendar() {
  const [dates, setDates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDates = async () => {
      setLoading(true);
      try {
        const res = await api.get("/waivers/approval-calendar");
        setDates((res.dates || []).map((d) => new Date(d)));
      } catch {
        setDates([]);
      } finally {
        setLoading(false);
      }
    };
    fetchDates();
  }, []);

  if (loading) return <div>Loading waiver approval calendar...</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Waiver Approval Calendar</h2>
      <Calendar
        tileClassName={({ date }) =>
          dates.some((d) => d.toDateString() === date.toDateString())
            ? "bg-green-200"
            : undefined
        }
      />
      <div className="text-xs text-gray-600 mt-2">
        Green dates indicate waiver approvals.
      </div>
    </div>
  );
}

export default LoanPaymentWaiverApprovalCalendar;
