import React from "react";

function LoanPaymentScheduleExporter({ schedule }) {
  const handleExport = () => {
    if (!schedule || !schedule.length) return;
    const header = ["Month", "Payment", "Principal", "Interest", "Balance"];
    const rows = schedule.map((row) =>
      [row.month, row.payment, row.principal, row.interest, row.balance].join(
        ",",
      ),
    );
    const csvContent = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "payment_schedule.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mb-4">
      <button
        className="bg-green-500 text-white px-4 py-2 rounded"
        onClick={handleExport}
        disabled={!schedule || !schedule.length}
      >
        Export Payment Schedule (CSV)
      </button>
    </div>
  );
}

export default LoanPaymentScheduleExporter;
