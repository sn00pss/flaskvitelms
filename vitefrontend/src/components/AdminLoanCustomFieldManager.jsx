import React, { useState } from "react";

function AdminLoanCustomFieldManager({ fields = [], onFieldsChange }) {
  const [customFields, setCustomFields] = useState(fields);
  const [newField, setNewField] = useState("");

  const handleAddField = (e) => {
    e.preventDefault();
    if (!newField.trim()) return;
    const updatedFields = [...customFields, newField];
    setCustomFields(updatedFields);
    setNewField("");
    if (onFieldsChange) onFieldsChange(updatedFields);
  };

  const handleRemoveField = (fieldToRemove) => {
    const updatedFields = customFields.filter((f) => f !== fieldToRemove);
    setCustomFields(updatedFields);
    if (onFieldsChange) onFieldsChange(updatedFields);
  };

  return (
    <div className="bg-white rounded shadow p-4 max-w-md mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Custom Loan Fields</h2>
      <form onSubmit={handleAddField} className="flex gap-2 mb-2">
        <input
          type="text"
          value={newField}
          onChange={(e) => setNewField(e.target.value)}
          className="border p-2 rounded flex-1"
          placeholder="Add custom field"
        />
        <button
          type="submit"
          className="bg-blue-500 text-white px-3 py-1 rounded"
        >
          Add
        </button>
      </form>
      <div className="flex flex-wrap gap-2">
        {customFields.map((field) => (
          <span
            key={field}
            className="bg-gray-200 px-2 py-1 rounded flex items-center"
          >
            {field}
            <button
              type="button"
              className="ml-2 text-red-600 font-bold"
              onClick={() => handleRemoveField(field)}
              title="Remove field"
            >
              ×
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}

export default AdminLoanCustomFieldManager;
