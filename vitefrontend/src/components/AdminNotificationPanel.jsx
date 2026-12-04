import React, { useEffect, useState } from "react";
import api from "../services/api";

function AdminNotificationPanel() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      setLoading(true);
      try {
        const res = await api.get("/notifications/");
        setNotifications(res.notifications || []);
      } catch {
        setNotifications([]);
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, []);

  if (loading) return <div>Loading notifications...</div>;
  if (!notifications.length) return <div>No notifications for admin.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-lg mx-auto">
      <h2 className="text-lg font-bold mb-4">Admin Notifications</h2>
      <ul>
        {notifications.map((n) => (
          <li
            key={n.id}
            className={`mb-2 p-2 rounded ${n.status === "unread" ? "bg-yellow-50" : ""}`}
          >
            <div>{n.message}</div>
            <div className="text-xs text-gray-400">
              {new Date(n.created_at).toLocaleString()}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default AdminNotificationPanel;
