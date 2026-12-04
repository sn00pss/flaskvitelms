import React, { useState } from "react";

function NotificationSettings({ settings, onSave }) {
  const [emailEnabled, setEmailEnabled] = useState(settings?.email ?? true);
  const [smsEnabled, setSmsEnabled] = useState(settings?.sms ?? false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSave) onSave({ email: emailEnabled, sms: smsEnabled });
  };

  return (
    <form
      className="max-w-md mx-auto p-4 bg-white rounded shadow"
      onSubmit={handleSubmit}
    >
      <h2 className="text-xl font-bold mb-4">Notification Settings</h2>
      <label className="block mb-2">
        <input
          type="checkbox"
          checked={emailEnabled}
          onChange={(e) => setEmailEnabled(e.target.checked)}
          className="mr-2"
        />
        Email Notifications
      </label>
      <label className="block mb-4">
        <input
          type="checkbox"
          checked={smsEnabled}
          onChange={(e) => setSmsEnabled(e.target.checked)}
          className="mr-2"
        />
        SMS Notifications
      </label>
      <button
        type="submit"
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Save
      </button>
    </form>
  );
}

export default NotificationSettings;
