import React, { useState } from "react";
import api from "../services/api";

function UserDeactivateButton({ userId, isActive, onStatusChange }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleToggle = async () => {
    setLoading(true);
    setError("");
    try {
      await api.put(`/users/${userId}/status`);
      if (onStatusChange) onStatusChange();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      className={`px-3 py-1 rounded ${isActive ? "bg-red-500" : "bg-green-500"} text-white`}
      disabled={loading}
      onClick={handleToggle}
    >
      {isActive ? "Deactivate" : "Activate"}
      {error && <span className="text-red-600 ml-2">{error}</span>}
    </button>
  );
}

export default UserDeactivateButton;
