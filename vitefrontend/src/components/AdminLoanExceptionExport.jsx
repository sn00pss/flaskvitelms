import React from "react";

function AdminLoanExceptionExport({ exceptions }) {
  const handleExport = () => {
    if (!exceptions || !exceptions.length) return;
    const header = [
      "Exception ID",
      "Loan ID",
      "Type",
      "Status",
      "Reported By",
      "Date",
    ];
    const rows = exceptions.map((e) =>
      [
        e.exception_id,
        e.loan_id,
        e.type,
        e.status,
        e.reported_by,
        e.date ? new Date(e.date).toLocaleString() : "",
      ].join(","),
    );
    const csvContent = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "loan_exceptions.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mb-4">
      <button
        className="bg-blue-500 text-white px-4 py-2 rounded"
        onClick={handleExport}
        disabled={!exceptions || !exceptions.length}
      >
        Export Exceptions (CSV)
      </button>
    </div>
  );
}

export default AdminLoanExceptionExport;
