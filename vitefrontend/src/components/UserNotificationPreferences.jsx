import React, { useState } from "react";

function UserNotificationPreferences({ preferences, onSave }) {
  const [email, setEmail] = useState(preferences?.email ?? true);
  const [sms, setSms] = useState(preferences?.sms ?? false);
  const [push, setPush] = useState(preferences?.push ?? false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSave) onSave({ email, sms, push });
  };

  return (
    <form
      className="max-w-md mx-auto p-4 bg-white rounded shadow"
      onSubmit={handleSubmit}
    >
      <h2 className="text-xl font-bold mb-4">Notification Preferences</h2>
      <label className="block mb-2">
        <input
          type="checkbox"
          checked={email}
          onChange={(e) => setEmail(e.target.checked)}
          className="mr-2"
        />
        Email Notifications
      </label>
      <label className="block mb-2">
        <input
          type="checkbox"
          checked={sms}
          onChange={(e) => setSms(e.target.checked)}
          className="mr-2"
        />
        SMS Notifications
      </label>
      <label className="block mb-4">
        <input
          type="checkbox"
          checked={push}
          onChange={(e) => setPush(e.target.checked)}
          className="mr-2"
        />
        Push Notifications
      </label>
      <button
        type="submit"
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Save Preferences
      </button>
    </form>
  );
}

export default UserNotificationPreferences;
