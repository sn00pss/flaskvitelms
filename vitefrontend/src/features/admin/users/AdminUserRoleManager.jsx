import React, { useEffect, useState } from "react";
import api from "../../../services/api";

function AdminUserRoleManager({ userId, currentRole, onRoleChange }) {
  const [role, setRole] = useState(currentRole);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleRoleChange = async (e) => {
    const newRole = e.target.value;
    setLoading(true);
    setError("");
    setMessage("");
    try {
      await api.put(`/users/${userId}/role`, { role: newRole });
      setRole(newRole);
      setMessage("Role updated!");
      if (onRoleChange) onRoleChange(newRole);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setRole(currentRole);
  }, [currentRole]);

  return (
    <div className="flex items-center gap-2">
      <select
        value={role}
        onChange={handleRoleChange}
        className="border p-2 rounded"
        disabled={loading}
      >
        <option value="user">User</option>
        <option value="staff">Staff</option>
        <option value="admin">Admin</option>
      </select>
      {message && <span className="text-green-600">{message}</span>}
      {error && <span className="text-red-600">{error}</span>}
    </div>
  );
}

export default AdminUserRoleManager;
