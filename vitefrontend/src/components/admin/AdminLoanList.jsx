import React, { useState } from "react";

const STATUS_COLORS = {
  pending: "bg-yellow-100 text-yellow-800",
  approved: "bg-blue-100 text-blue-800",
  rejected: "bg-red-100 text-red-800",
  active: "bg-green-100 text-green-800",
  paid: "bg-gray-100 text-gray-800",
  defaulted: "bg-red-200 text-red-900",
  closed: "bg-gray-200 text-gray-700",
};

/**
 * Admin loan management table.
 *
 * Props:
 *   loans: array of loan objects (from loanService.getLoans)
 *   onApprove: (loanId) => Promise
 *   onReject: (loanId) => Promise
 *   onViewDetails: (loanId) => void (optional)
 *   loading: bool
 */
function AdminLoanList({ loans = [], onApprove, onReject, onViewDetails, loading = false }) {
  const [busyId, setBusyId] = useState(null);
  const [confirm, setConfirm] = useState(null); // { loanId, action: "approve" | "reject" }

  if (loading) {
    return <div className="text-gray-500 p-4">Loading loans...</div>;
  }

  if (!loans || loans.length === 0) {
    return (
      <div className="text-gray-500 p-4 text-center bg-gray-50 rounded">
        No loans to review.
      </div>
    );
  }

  const executeAction = async () => {
    if (!confirm) return;
    setBusyId(confirm.loanId);
    try {
      if (confirm.action === "approve") {
        await onApprove(confirm.loanId);
      } else {
        await onReject(confirm.loanId);
      }
    } finally {
      setBusyId(null);
      setConfirm(null);
    }
  };

  return (
    <>
      <div className="overflow-x-auto rounded-lg border border-red-200">
        <table className="w-full text-sm">
          <thead className="bg-red-100 text-red-900">
            <tr>
              <th className="p-2 text-left">#</th>
              <th className="p-2 text-left">Borrower</th>
              <th className="p-2 text-right">Amount</th>
              <th className="p-2 text-right">Rate</th>
              <th className="p-2 text-right">Term</th>
              <th className="p-2 text-center">Status</th>
              <th className="p-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loans.map((loan) => {
              const status = (loan.status || "").toLowerCase();
              const statusClass = STATUS_COLORS[status] || "bg-gray-100 text-gray-800";
              const isPending = status === "pending";
              const isBusy = busyId === loan.id;

              return (
                <tr
                  key={loan.id}
                  className="border-b border-gray-100 hover:bg-red-50 transition-colors"
                >
                  <td className="p-2 font-medium">{loan.id}</td>
                  <td className="p-2">
                    <div className="font-medium">
                      {loan.borrower_name || `User #${loan.borrower_id}`}
                    </div>
                    <div className="text-xs text-gray-500">
                      {loan.borrower_email || ""}
                    </div>
                  </td>
                  <td className="p-2 text-right font-mono">
                    ₱{Number(loan.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  <td className="p-2 text-right font-mono">{loan.interest_rate}%</td>
                  <td className="p-2 text-right">{loan.term_months} mo</td>
                  <td className="p-2 text-center">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-xs font-semibold uppercase ${statusClass}`}
                    >
                      {status}
                    </span>
                  </td>
                  <td className="p-2">
                    <div className="flex gap-1 justify-end">
                      {isPending && (
                        <>
                          <button
                            onClick={() =>
                              setConfirm({ loanId: loan.id, action: "approve" })
                            }
                            className="bg-green-500 hover:bg-green-600 text-white px-2 py-1 rounded text-xs"
                            disabled={isBusy}
                          >
                            Approve
                          </button>
                          <button
                            onClick={() =>
                              setConfirm({ loanId: loan.id, action: "reject" })
                            }
                            className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded text-xs"
                            disabled={isBusy}
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {onViewDetails && (
                        <button
                          onClick={() => onViewDetails(loan.id)}
                          className="bg-gray-400 hover:bg-gray-500 text-white px-2 py-1 rounded text-xs"
                        >
                          View
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Confirmation dialog */}
      {confirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-sm w-full p-6">
            <h3 className="text-lg font-bold mb-2">
              Confirm {confirm.action === "approve" ? "Approval" : "Rejection"}
            </h3>
            <p className="text-gray-700 mb-4">
              {confirm.action === "approve"
                ? `Approve loan #${confirm.loanId}? The borrower will be able to start paying.`
                : `Reject loan #${confirm.loanId}? This cannot be undone.`}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirm(null)}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 rounded"
                disabled={busyId !== null}
              >
                Cancel
              </button>
              <button
                onClick={executeAction}
                className={`flex-1 text-white py-2 rounded ${
                  confirm.action === "approve"
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-red-600 hover:bg-red-700"
                } disabled:opacity-50`}
                disabled={busyId !== null}
              >
                {busyId ? "Processing..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default AdminLoanList;