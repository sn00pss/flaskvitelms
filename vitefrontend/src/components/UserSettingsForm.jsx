import React, { useState } from "react";

function UserSettingsForm({ settings, onSave }) {
  const [form, setForm] = useState(
    settings || { theme: "light", language: "en" },
  );

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSave) onSave(form);
  };

  return (
    <form
      className="max-w-md mx-auto p-4 bg-white rounded shadow"
      onSubmit={handleSubmit}
    >
      <h2 className="text-xl font-bold mb-4">User Settings</h2>
      <label className="block mb-2">Theme</label>
      <select
        name="theme"
        value={form.theme}
        onChange={handleChange}
        className="border p-2 w-full mb-4"
      >
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
      <label className="block mb-2">Language</label>
      <select
        name="language"
        value={form.language}
        onChange={handleChange}
        className="border p-2 w-full mb-4"
      >
        <option value="en">English</option>
        <option value="es">Spanish</option>
        {/* Add more languages as needed */}
      </select>
      <button
        type="submit"
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Save
      </button>
    </form>
  );
}

export default UserSettingsForm;
