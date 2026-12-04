import React from "react";
import { NavLink } from "react-router-dom";

function AdminSidebar() {
  return (
    <aside className="w-64 h-full bg-gray-100 p-6 shadow-md">
      <nav className="flex flex-col gap-4">
        <NavLink
          to="/admin/dashboard"
          className="font-semibold text-gray-700"
          activeClassName="text-blue-600"
        >
          Dashboard
        </NavLink>
        <NavLink
          to="/admin/loans"
          className="font-semibold text-gray-700"
          activeClassName="text-blue-600"
        >
          Loans
        </NavLink>
        <NavLink
          to="/admin/users"
          className="font-semibold text-gray-700"
          activeClassName="text-blue-600"
        >
          Users
        </NavLink>
        <NavLink
          to="/admin/audit-log"
          className="font-semibold text-gray-700"
          activeClassName="text-blue-600"
        >
          Audit Log
        </NavLink>
        <NavLink
          to="/admin/reports"
          className="font-semibold text-gray-700"
          activeClassName="text-blue-600"
        >
          Reports
        </NavLink>
      </nav>
    </aside>
  );
}

export default AdminSidebar;
