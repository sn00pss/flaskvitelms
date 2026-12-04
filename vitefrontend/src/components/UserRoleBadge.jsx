import React from "react";

function UserRoleBadge({ role }) {
  let color = "gray";
  if (role === "admin") color = "red";
  else if (role === "staff") color = "blue";
  else if (role === "user") color = "green";

  return (
    <span
      className={`inline-block px-2 py-1 rounded text-white bg-${color}-500 text-xs font-semibold`}
    >
      {role.charAt(0).toUpperCase() + role.slice(1)}
    </span>
  );
}

export default UserRoleBadge;
