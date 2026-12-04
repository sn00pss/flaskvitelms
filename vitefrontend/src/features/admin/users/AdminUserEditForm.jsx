import React, { useState } from "react";
import api from "../../../services/api";

function AdminUserEditForm({ user, onUpdated }) {
  const [form, setForm] = useState({
    name: user.name,
    email: user.email,
    role: user.role,
    is_verified: user.is_verified,
    is_active: user.is_active,
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({
      ...f,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await api.put(`/users/${user.id}`, form);
      setMessage("User updated!");
      if (onUpdated) onUpdated();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form
      className="max-w-md mx-auto p-4 bg-white rounded shadow"
      onSubmit={handleSubmit}
    >
      <h2 className="text-xl font-bold mb-4">Edit User</h2>
      <label className="block mb-2">Name</label>
      <input
        name="name"
        value={form.name}
        onChange={handleChange}
        className="border p-2 w-full mb-4"
      />
      <label className="block mb-2">Email</label>
      <input
        name="email"
        value={form.email}
        onChange={handleChange}
        className="border p-2 w-full mb-4"
      />
      <label className="block mb-2">Role</label>
      <select
        name="role"
        value={form.role}
        onChange={handleChange}
        className="border p-2 w-full mb-4"
      >
        <option value="user">User</option>
        <option value="staff">Staff</option>
        <option value="admin">Admin</option>
      </select>
      <label className="block mb-2">
        <input
          type="checkbox"
          name="is_verified"
          checked={form.is_verified}
          onChange={handleChange}
        />
        <span className="ml-2">Verified</span>
      </label>
      <label className="block mb-2">
        <input
          type="checkbox"
          name="is_active"
          checked={form.is_active}
          onChange={handleChange}
        />
        <span className="ml-2">Active</span>
      </label>
      <button
        type="submit"
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Update
      </button>
      {message && <div className="text-green-600 mt-2">{message}</div>}
      {error && <div className="text-red-600 mt-2">{error}</div>}
    </form>
  );
}

export default AdminUserEditForm;
