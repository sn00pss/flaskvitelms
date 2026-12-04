import React from "react";

function UserLoanRepaymentAutoScheduleExport({ schedules }) {
  const handleExport = () => {
    if (!schedules || !schedules.length) return;
    const header = [
      "Schedule ID",
      "Status",
      "Repayment Day",
      "Created",
      "Last Updated",
    ];
    const rows = schedules.map((s) =>
      [
        s.schedule_id,
        s.status,
        s.repay_day,
        s.created_at ? new Date(s.created_at).toLocaleString() : "",
        s.updated_at ? new Date(s.updated_at).toLocaleString() : "",
      ].join(","),
    );
    const csvContent = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "auto_schedules.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mb-4">
      <button
        className="bg-blue-500 text-white px-4 py-2 rounded"
        onClick={handleExport}
        disabled={!schedules || !schedules.length}
      >
        Export Auto Schedules (CSV)
      </button>
    </div>
  );
}

export default UserLoanRepaymentAutoScheduleExport;
