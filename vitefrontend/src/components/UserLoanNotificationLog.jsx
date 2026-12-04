import React, { useEffect, useState } from "react";
import api from "../services/api";

function UserLoanNotificationLog({ userId }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/users/${userId}/notifications`);
        setNotifications(res.notifications || []);
      } catch {
        setNotifications([]);
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, [userId]);

  if (loading) return <div>Loading notifications...</div>;
  if (!notifications.length) return <div>No notifications found.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-lg mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Notification Log</h2>
      <ul>
        {notifications.map((n, idx) => (
          <li key={idx} className="mb-2 border-b pb-1">
            <div>
              <span className="font-semibold">{n.type}</span>: {n.message}
            </div>
            <div className="text-xs text-gray-400">
              {new Date(n.sent_at).toLocaleString()}
            </div>
            {n.status && (
              <div className="text-xs text-gray-600">Status: {n.status}</div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default UserLoanNotificationLog;
