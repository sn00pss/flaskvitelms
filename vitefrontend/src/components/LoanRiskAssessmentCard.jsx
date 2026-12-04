import React from "react";

function getRiskLevel(loan) {
  if (loan.status === "overdue") return { level: "High", color: "red" };
  if (loan.interest_rate > 20) return { level: "Medium", color: "yellow" };
  if (loan.amount > 10000) return { level: "Medium", color: "yellow" };
  return { level: "Low", color: "green" };
}

function LoanRiskAssessmentCard({ loan }) {
  if (!loan) return null;
  const risk = getRiskLevel(loan);

  return (
    <div className={`bg-${risk.color}-100 rounded shadow p-4 max-w-md mx-auto`}>
      <h2 className="text-lg font-bold mb-2">Risk Assessment</h2>
      <div>
        <span className="font-semibold">Risk Level:</span>{" "}
        <span className={`text-${risk.color}-700 font-bold`}>{risk.level}</span>
      </div>
      <div className="mt-2 text-sm text-gray-700">
        {risk.level === "High" &&
          "This loan is overdue or has a high risk of default."}
        {risk.level === "Medium" &&
          "This loan has moderate risk due to amount or interest rate."}
        {risk.level === "Low" && "This loan is considered low risk."}
      </div>
    </div>
  );
}

export default LoanRiskAssessmentCard;
