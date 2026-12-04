import React, { useState } from "react";

function AdminAuditLogFilter({ onFilter }) {
  const [userId, setUserId] = useState("");
  const [action, setAction] = useState("");
  const [resourceType, setResourceType] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onFilter({
      user_id: userId,
      action,
      resource_type: resourceType,
    });
  };

  return (
    <form className="flex flex-wrap gap-2 mb-4" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="User ID"
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
        className="border p-2 rounded"
      />
      <input
        type="text"
        placeholder="Action"
        value={action}
        onChange={(e) => setAction(e.target.value)}
        className="border p-2 rounded"
      />
      <input
        type="text"
        placeholder="Resource Type"
        value={resourceType}
        onChange={(e) => setResourceType(e.target.value)}
        className="border p-2 rounded"
      />
      <button
        type="submit"
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Filter
      </button>
    </form>
  );
}

export default AdminAuditLogFilter;
