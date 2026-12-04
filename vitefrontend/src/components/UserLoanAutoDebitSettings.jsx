import React, { useState } from "react";

function UserLoanAutoDebitSettings({ enabled, account, onSave }) {
  const [autoDebit, setAutoDebit] = useState(enabled ?? false);
  const [bankAccount, setBankAccount] = useState(account || "");
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSave) onSave({ autoDebit, bankAccount });
    setMessage("Settings saved!");
  };

  return (
    <form
      className="max-w-md mx-auto p-4 bg-white rounded shadow mb-4"
      onSubmit={handleSubmit}
    >
      <h2 className="text-lg font-bold mb-2">Auto-Debit Settings</h2>
      <label className="block mb-2">
        <input
          type="checkbox"
          checked={autoDebit}
          onChange={(e) => setAutoDebit(e.target.checked)}
          className="mr-2"
        />
        Enable Auto-Debit for Repayments
      </label>
      <label className="block mb-2 mt-4">Bank Account Number</label>
      <input
        type="text"
        value={bankAccount}
        onChange={(e) => setBankAccount(e.target.value)}
        className="border p-2 w-full mb-4"
        required={autoDebit}
        disabled={!autoDebit}
      />
      <button
        type="submit"
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Save
      </button>
      {message && <div className="text-green-600 mt-2">{message}</div>}
    </form>
  );
}

export default UserLoanAutoDebitSettings;
