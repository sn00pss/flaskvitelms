import React from "react";
import UserAvatar from "./UserAvatar";

function UserWelcomeBanner({ user }) {
  if (!user) return null;
  return (
    <div className="flex items-center bg-blue-100 rounded p-4 mb-4 shadow">
      <UserAvatar name={user.name} size={48} />
      <div className="ml-4">
        <div className="text-lg font-bold">Welcome, {user.name}!</div>
        <div className="text-sm text-gray-600">
          Role: {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
        </div>
      </div>
    </div>
  );
}

export default UserWelcomeBanner;
