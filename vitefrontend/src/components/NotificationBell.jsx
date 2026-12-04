import React, { useEffect, useState } from "react";
import api from "../services/api";

function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await api.get("/notifications/");
        setNotifications(res.notifications || []);
      } catch {
        setNotifications([]);
      }
    };
    fetchNotifications();
  }, []);

  const unreadCount = notifications.filter((n) => n.status === "unread").length;

  return (
    <div className="relative">
      <button
        className="relative"
        onClick={() => setOpen((o) => !o)}
        aria-label="Show notifications"
      >
        <span className="material-icons text-2xl">notifications</span>
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 bg-red-500 text-white rounded-full px-2 text-xs">
            {unreadCount}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white border rounded shadow-lg z-50">
          <div className="p-2 font-bold border-b">Notifications</div>
          {notifications.length === 0 ? (
            <div className="p-2 text-gray-500">No notifications</div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`p-2 border-b ${n.status === "unread" ? "bg-red-50" : ""}`}
              >
                <div>{n.message}</div>
                <div className="text-xs text-gray-400">
                  {new Date(n.created_at).toLocaleString()}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
