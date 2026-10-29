'use client';

import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import PageBreadcrumb from '../components/PageBreadcrumb';
import { errorMessage } from '../api/axiosInstance';
import { changePassword, createUser, deleteUser, getUsers } from '../api/users';

const inputClass =
  'w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 outline-none focus:border-blue-500';
const labelClass = 'mb-1.5 block text-sm font-medium text-gray-700';

const emptyUser = { name: '', email: '', password: '', role: 'admin' };
const roleLabels = { super_admin: 'Super admin', admin: 'Admin' };

// Dashboard accounts (stored in the database's users table) and the signed-in user's password.
// Only a super admin sees and manages the accounts; everyone can change their own password.
export default function Users({ currentUserId, isSuperAdmin }) {
  const [users, setUsers] = useState([]);
  const [newUser, setNewUser] = useState(emptyUser);
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const [busy, setBusy] = useState(false);

  const loadUsers = async () => {
    try {
      setUsers(await getUsers());
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to load users.'));
    }
  };

  useEffect(() => {
    if (!isSuperAdmin) return;
    getUsers()
      .then(setUsers)
      .catch((error) => toast.error(errorMessage(error, 'Failed to load users.')));
  }, [isSuperAdmin]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await createUser(newUser);
      toast.success('User added');
      setNewUser(emptyUser);
      loadUsers();
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to add user.'));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Delete the account ${user.email}?`)) return;
    try {
      await deleteUser(user.id);
      toast.success('User deleted');
      loadUsers();
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to delete user.'));
    }
  };

  const handlePassword = async (e) => {
    e.preventDefault();
    if (passwords.next !== passwords.confirm) {
      toast.error('The new passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      await changePassword(passwords.current, passwords.next);
      toast.success('Password changed');
      setPasswords({ current: '', next: '', confirm: '' });
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to change password.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageBreadcrumb pageTitle="Users" />
      <div className="grid gap-6 xl:grid-cols-3">
        {isSuperAdmin && (
          <div className="rounded-2xl border border-gray-200 bg-white p-6 xl:col-span-2">
            <h3 className="mb-4 text-lg font-semibold text-gray-800">Dashboard accounts ({users.length})</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-500">
                    <th className="py-3 pr-4 font-medium">Name</th>
                    <th className="py-3 pr-4 font-medium">Email</th>
                    <th className="py-3 pr-4 font-medium">Role</th>
                    <th className="py-3 pr-4 font-medium">Added</th>
                    <th className="py-3" />
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b border-gray-100">
                      <td className="py-3 pr-4 text-gray-800">
                        {user.name || '—'}
                        {user.id === currentUserId && <span className="ml-2 text-xs text-blue-600">(you)</span>}
                      </td>
                      <td className="py-3 pr-4 text-gray-600">{user.email}</td>
                      <td className="py-3 pr-4 text-gray-600">{roleLabels[user.role] || user.role}</td>
                      <td className="py-3 pr-4 text-gray-500">
                        {new Date(user.created_at).toLocaleDateString('en-GB')}
                      </td>
                      <td className="py-3 text-right">
                        {user.id !== currentUserId && (
                          <button
                            onClick={() => handleDelete(user)}
                            className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100"
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="space-y-6">
          {isSuperAdmin && (
            <form onSubmit={handleCreate} className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6">
              <h3 className="text-lg font-semibold text-gray-800">Add a user</h3>
              <div>
                <label className={labelClass}>Name</label>
                <input
                  className={inputClass}
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                />
              </div>
              <div>
                <label className={labelClass}>Email *</label>
                <input
                  type="email"
                  required
                  className={inputClass}
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                />
              </div>
              <div>
                <label className={labelClass}>Password * (8+ characters)</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className={inputClass}
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                />
              </div>
              <div>
                <label className={labelClass}>Role</label>
                <select
                  className={inputClass}
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                >
                  <option value="admin">Admin — articles and FAQ</option>
                  <option value="super_admin">Super admin — also manages accounts</option>
                </select>
              </div>
              <button
                disabled={busy}
                className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                Add user
              </button>
            </form>
          )}

          <form onSubmit={handlePassword} className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6">
            <h3 className="text-lg font-semibold text-gray-800">Change my password</h3>
            {[
              ['current', 'Current password', 'current-password'],
              ['next', 'New password', 'new-password'],
              ['confirm', 'Repeat new password', 'new-password'],
            ].map(([field, label, autoComplete]) => (
              <div key={field}>
                <label className={labelClass}>{label}</label>
                <input
                  type="password"
                  required
                  minLength={field === 'current' ? undefined : 8}
                  autoComplete={autoComplete}
                  className={inputClass}
                  value={passwords[field]}
                  onChange={(e) => setPasswords({ ...passwords, [field]: e.target.value })}
                />
              </div>
            ))}
            <button
              disabled={busy}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Change password
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
