import React, { useEffect, useState } from "react";
import Calendar from "react-calendar";
import loanService from "../services/loanService";

function UserLoanRepaymentCalendar({ userId }) {
  const [dates, setDates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRepayments = async () => {
      setLoading(true);
      try {
        const loans = await loanService.getMyLoans();
        const allDates = [];
        (loans || []).forEach((loan) => {
          (loan.payments || []).forEach((payment) => {
            allDates.push(new Date(payment.due_date));
          });
        });
        setDates(allDates);
      } catch {
        setDates([]);
      } finally {
        setLoading(false);
      }
    };
    fetchRepayments();
  }, [userId]);

  if (loading) return <div>Loading repayment calendar...</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Repayment Calendar</h2>
      <Calendar
        tileClassName={({ date }) =>
          dates.some((d) => d.toDateString() === date.toDateString())
            ? "bg-green-200"
            : undefined
        }
      />
      <div className="text-xs text-gray-600 mt-2">
        Green dates indicate scheduled repayments.
      </div>
    </div>
  );
}

export default UserLoanRepaymentCalendar;
