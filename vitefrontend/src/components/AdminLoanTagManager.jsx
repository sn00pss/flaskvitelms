import React, { useEffect, useState } from "react";
import api from "../services/api";

function AdminLoanTagManager({ loanId, initialTags = [], onTagsUpdated }) {
  const [tags, setTags] = useState(initialTags);
  const [newTag, setNewTag] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setTags(initialTags);
  }, [initialTags]);

  const handleAddTag = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    if (!newTag.trim()) return;
    try {
      // Simulate API call
      await api.post(`/loans/${loanId}/tags`, { tag: newTag });
      setTags([...tags, newTag]);
      setNewTag("");
      setMessage("Tag added!");
      if (onTagsUpdated) onTagsUpdated([...tags, newTag]);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRemoveTag = async (tagToRemove) => {
    setMessage("");
    setError("");
    try {
      // Simulate API call
      await api.delete(`/loans/${loanId}/tags/${tagToRemove}`);
      const updatedTags = tags.filter((tag) => tag !== tagToRemove);
      setTags(updatedTags);
      setMessage("Tag removed!");
      if (onTagsUpdated) onTagsUpdated(updatedTags);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="bg-white rounded shadow p-4 max-w-md mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Loan Tags</h2>
      <form onSubmit={handleAddTag} className="flex gap-2 mb-2">
        <input
          type="text"
          value={newTag}
          onChange={(e) => setNewTag(e.target.value)}
          className="border p-2 rounded flex-1"
          placeholder="Add tag"
        />
        <button
          type="submit"
          className="bg-blue-500 text-white px-3 py-1 rounded"
        >
          Add
        </button>
      </form>
      {message && <div className="text-green-600 mb-2">{message}</div>}
      {error && <div className="text-red-600 mb-2">{error}</div>}
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <span
            key={tag}
            className="bg-gray-200 px-2 py-1 rounded flex items-center"
          >
            {tag}
            <button
              type="button"
              className="ml-2 text-red-600 font-bold"
              onClick={() => handleRemoveTag(tag)}
              title="Remove tag"
            >
              ×
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}

export default AdminLoanTagManager;
