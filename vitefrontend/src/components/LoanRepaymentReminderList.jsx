import React, { useEffect, useState } from "react";
import loanService from "../services/loanService";
import RepaymentReminder from "./RepaymentReminder";

function LoanRepaymentReminderList({ userId }) {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLoans = async () => {
      setLoading(true);
      try {
        const res = await loanService.getMyLoans();
        setLoans(res || []);
      } catch {
        setLoans([]);
      } finally {
        setLoading(false);
      }
    };
    fetchLoans();
  }, [userId]);

  if (loading) return <div>Loading repayment reminders...</div>;
  if (!loans.length) return <div>No loans found.</div>;

  // Assume each loan has a next_due_date and next_due_amount field
  return (
    <div>
      <h2 className="text-lg font-bold mb-4">Upcoming Repayments</h2>
      {loans.map((loan) =>
        loan.next_due_date && loan.next_due_amount ? (
          <RepaymentReminder
            key={loan.id}
            dueDate={loan.next_due_date}
            amount={loan.next_due_amount}
          />
        ) : null,
      )}
    </div>
  );
}

export default LoanRepaymentReminderList;
