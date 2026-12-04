import React, { useEffect, useState } from "react";
import api from "../services/api";

function UserProfileActivityFeed({ userId }) {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivities = async () => {
      setLoading(true);
      try {
        const res = await api.get("/admin/audit-log");
        setActivities((res.logs || []).filter((log) => log.user_id === userId));
      } catch {
        setActivities([]);
      } finally {
        setLoading(false);
      }
    };
    if (userId) fetchActivities();
  }, [userId]);

  if (loading) return <div>Loading activity feed...</div>;
  if (!activities.length) return <div>No activity found for this user.</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-lg mx-auto">
      <h2 className="text-lg font-bold mb-4">Activity Feed</h2>
      <ul>
        {activities.map((act) => (
          <li key={act.id} className="mb-2">
            <div>
              <span className="font-semibold">{act.action}</span> on{" "}
              {act.resource_type} #{act.resource_id}
            </div>
            <div className="text-xs text-gray-400">
              {new Date(act.created_at).toLocaleString()}
            </div>
            {act.details && (
              <div className="text-xs text-gray-600">{act.details}</div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default UserProfileActivityFeed;
