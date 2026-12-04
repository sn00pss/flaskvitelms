import React, { useEffect, useState } from "react";
import { Doughnut } from "react-chartjs-2";
import loanService from "../services/loanService";

function UserLoanRepaymentBreakdownChart({ loanId }) {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const fetchBreakdown = async () => {
      const loans = await loanService.getMyLoans();
      const loan = (loans || []).find((l) => l.id === loanId);
      if (!loan || !loan.payments) return setChartData(null);
      let principal = 0,
        interest = 0,
        fees = 0;
      loan.payments.forEach((p) => {
        principal += p.principal || 0;
        interest += p.interest || 0;
        fees += p.fees || 0;
      });
      setChartData({
        labels: ["Principal", "Interest", "Fees"],
        datasets: [
          {
            data: [principal, interest, fees],
            backgroundColor: ["#10b981", "#f59e42", "#a78bfa"],
          },
        ],
      });
    };
    fetchBreakdown();
  }, [loanId]);

  if (!chartData) return <div>Loading repayment breakdown...</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-md mx-auto">
      <h2 className="text-lg font-bold mb-4">Repayment Breakdown</h2>
      <Doughnut data={chartData} />
    </div>
  );
}

export default UserLoanRepaymentBreakdownChart;
