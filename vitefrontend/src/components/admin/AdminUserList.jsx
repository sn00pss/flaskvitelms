import React, { useState } from "react";
import userService from "../../services/userService";
import { useAuth } from "../../context/AuthContext";

const ROLE_COLORS = {
  admin: "bg-red-100 text-red-800",
  staff: "bg-blue-100 text-blue-800",
  user: "bg-gray-100 text-gray-800",
  borrower: "bg-gray-100 text-gray-700",
  lender: "bg-gray-100 text-gray-700",
};

const ROLE_OPTIONS = ["user", "staff", "admin"];

function AdminUserList({ users = [], loading = false, onUsersUpdated }) {
  const { user: currentUser } = useAuth();
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const handleRoleChange = async (userId, newRole) => {
    setBusyId(userId);
    setError(null);
    try {
      await userService.updateUserRole(userId, newRole);
      if (onUsersUpdated) await onUsersUpdated();
    } catch (err) {
      setError(err.message || "Failed to update role");
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleStatus = (userId, currentActive) => {
    setConfirm({ userId, isActive: currentActive });
  };

  const executeStatusToggle = async () => {
    if (!confirm) return;
    setBusyId(confirm.userId);
    setError(null);
    try {
      await userService.deactivateUser(confirm.userId);
      if (onUsersUpdated) await onUsersUpdated();
    } catch (err) {
      setError(err.message || "Failed to toggle status");
    } finally {
      setBusyId(null);
      setConfirm(null);
    }
  };

  if (loading) {
    return <div className="text-gray-500 p-4">Loading users...</div>;
  }

  if (!users || users.length === 0) {
    return (
      <div className="text-gray-500 p-4 text-center bg-gray-50 rounded">
        No users found.
      </div>
    );
  }

  return (
    <>
      {error && (
        <div className="bg-red-100 border border-red-300 text-red-700 rounded px-4 py-2 mb-4 text-sm">
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-red-200">
        <table className="w-full text-sm">
          <thead className="bg-red-100 text-red-900">
            <tr>
              <th className="p-2 text-left">#</th>
              <th className="p-2 text-left">Name</th>
              <th className="p-2 text-left">Email</th>
              <th className="p-2 text-center">Role</th>
              <th className="p-2 text-center">Status</th>
              <th className="p-2 text-left">Last Login</th>
              <th className="p-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const isSelf = currentUser && u.id === currentUser.id;
              const isBusy = busyId === u.id || isSelf;
              const roleClass = ROLE_COLORS[u.role] || "bg-gray-100 text-gray-800";
              return (
                <tr
                  key={u.id}
                  className="border-b border-gray-100 hover:bg-red-50 transition-colors"
                >
                  <td className="p-2 font-medium">{u.id}</td>
                  <td className="p-2">{u.name}</td>
                  <td className="p-2 text-gray-600">{u.email}</td>
                  <td className="p-2 text-center">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      className={`px-2 py-1 rounded text-xs font-semibold uppercase border-0 ${roleClass}`}
                      disabled={isBusy}
                    >
                      {ROLE_OPTIONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                      {!ROLE_OPTIONS.includes(u.role) && (
                        <option value={u.role}>{u.role}</option>
                      )}
                    </select>
                  </td>
                  <td className="p-2 text-center">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-xs font-semibold uppercase ${
                        u.is_active
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {u.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="p-2 text-gray-600 text-xs">
                    {u.last_login
                      ? new Date(u.last_login).toLocaleString()
                      : "Never"}
                  </td>
                  <td className="p-2 text-right">
                    <button
                      onClick={() => handleToggleStatus(u.id, u.is_active)}
                      className={`px-2 py-1 rounded text-xs ${
                        u.is_active
                          ? "bg-red-500 hover:bg-red-600 text-white"
                          : "bg-green-500 hover:bg-green-600 text-white"
                      } disabled:opacity-50`}
                      disabled={isBusy}
                    >
                      {isSelf
                        ? "Current User"
                        : u.is_active
                          ? "Deactivate"
                          : "Activate"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {confirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-sm w-full p-6">
            <h3 className="text-lg font-bold mb-2">
              Confirm {confirm.isActive ? "Deactivation" : "Activation"}
            </h3>
            <p className="text-gray-700 mb-4">
              {confirm.isActive
                ? "Deactivate this user? They won't be able to log in."
                : "Activate this user? They'll be able to log in again."}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirm(null)}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 rounded"
                disabled={busyId !== null}
              >
                Cancel
              </button>
              <button
                onClick={executeStatusToggle}
                className={`flex-1 text-white py-2 rounded ${
                  confirm.isActive
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-green-600 hover:bg-green-700"
                } disabled:opacity-50`}
                disabled={busyId !== null}
              >
                {busyId ? "Processing..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default AdminUserList;