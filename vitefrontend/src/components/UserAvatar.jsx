import React from "react";

function UserAvatar({ name, size = 40 }) {
  const initials = name
    ? name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <div
      className="flex items-center justify-center rounded-full bg-blue-500 text-white font-bold"
      style={{ width: size, height: size, fontSize: size / 2 }}
      title={name}
    >
      {initials}
    </div>
  );
}

export default UserAvatar;
