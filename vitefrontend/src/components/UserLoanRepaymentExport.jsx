import React from "react";

function UserLoanRepaymentExport({ repayments }) {
  const handleExport = () => {
    if (!repayments || !repayments.length) return;
    const header = ["Date", "Amount", "Status"];
    const rows = repayments.map((r) =>
      [new Date(r.date).toLocaleDateString(), r.amount, r.status].join(","),
    );
    const csvContent = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "repayments.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mb-4">
      <button
        className="bg-green-500 text-white px-4 py-2 rounded"
        onClick={handleExport}
        disabled={!repayments || !repayments.length}
      >
        Export Repayments (CSV)
      </button>
    </div>
  );
}

export default UserLoanRepaymentExport;
