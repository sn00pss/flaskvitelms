import React from "react";

function LoanPaymentWaiverApprovalExport({ waivers }) {
  const handleExport = () => {
    if (!waivers || !waivers.length) return;
    const header = [
      "Waiver ID",
      "Payment ID",
      "Status",
      "Requested By",
      "Date",
    ];
    const rows = waivers.map((w) =>
      [
        w.waiver_id,
        w.payment_id,
        w.status,
        w.requested_by,
        w.date ? new Date(w.date).toLocaleString() : "",
      ].join(","),
    );
    const csvContent = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "waiver_approvals.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mb-4">
      <button
        className="bg-green-500 text-white px-4 py-2 rounded"
        onClick={handleExport}
        disabled={!waivers || !waivers.length}
      >
        Export Waiver Approvals (CSV)
      </button>
    </div>
  );
}

export default LoanPaymentWaiverApprovalExport;
