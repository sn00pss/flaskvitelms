import React from "react";

function LoanPaymentConfirmationModal({ open, amount, onConfirm, onCancel }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
      <div className="bg-white rounded shadow p-6 max-w-sm w-full">
        <h2 className="text-lg font-bold mb-4">Confirm Payment</h2>
        <div className="mb-4">
          Are you sure you want to make a payment of{" "}
          <span className="font-semibold">${amount}</span>?
        </div>
        <div className="flex justify-end gap-2">
          <button
            className="bg-gray-300 text-gray-700 px-4 py-2 rounded"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            className="bg-green-500 text-white px-4 py-2 rounded"
            onClick={onConfirm}
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}

export default LoanPaymentConfirmationModal;
