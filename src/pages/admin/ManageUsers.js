import React, { useState, useEffect } from 'react';
import { useGlobal } from '../../context/GlobalContext';
import Modal from '../../components/modals/Modal';
import Button from '../../components/ui/Button';

const ROLE_STYLES = {
  admin:   { label: 'Admin',   icon: '👨‍💼', color: 'bg-violet-100 text-violet-700' },
  waiter:  { label: 'Waiter',  icon: '🤵',   color: 'bg-blue-100 text-blue-700' },
  kitchen: { label: 'Kitchen', icon: '👨‍🍳', color: 'bg-orange-100 text-orange-700' },
};

const EMPTY_FORM = { name: '', email: '', password: '123456', role: 'waiter' };

function ManageUsers() {
  const { users, fetchUsers, addUser, updateUser, deleteUser } = useGlobal();
  const [isModalOpen,  setIsModalOpen]  = useState(false);
  const [form,         setForm]         = useState(EMPTY_FORM);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [editingId,    setEditingId]    = useState(null);

  // FIX: fetch users when admin opens this page
  useEffect(() => { fetchUsers(); }, []);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const openAddModal = () => { setEditingId(null); setForm(EMPTY_FORM); setIsModalOpen(true); };

  const openEditModal = (user) => {
    setEditingId(user.id);
    setForm({ name: user.name, email: user.email, password: '', role: user.role });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingId) await updateUser(editingId, form);
    else           await addUser(form);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Manage Users</h1>
          <p className="text-gray-500 text-sm mt-1">{users.length} system users</p>
        </div>
        <Button onClick={openAddModal}>👤 Add New User</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {users.map(user => {
          const roleConfig = ROLE_STYLES[user.role] || ROLE_STYLES.waiter;
          return (
            <div key={user.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <div className="flex items-center gap-4 mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold ${roleConfig.color}`}>
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 truncate">{user.name}</p>
                  <p className="text-xs text-gray-400 truncate">{user.email}</p>
                </div>
              </div>
              <div className="flex items-center justify-between mb-4">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${roleConfig.color}`}>
                  <span>{roleConfig.icon}</span>{roleConfig.label}
                </span>
                <span className={`text-xs ${user.active ? 'text-green-600' : 'text-gray-400'}`}>
                  {user.active ? '● Active' : '○ Inactive'}
                </span>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" fullWidth onClick={() => openEditModal(user)}>✏️ Edit</Button>
                {user.id !== 1 && (
                  <Button variant="danger" size="sm" onClick={() => setDeleteConfirm(user.id)}>🗑️</Button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}
        title={editingId ? '✏️ Edit User' : '👤 Add New User'} size="sm">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
            <input name="name" value={form.name} onChange={handleFormChange} required placeholder="John Doe"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-300" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
            <input name="email" type="email" value={form.email} onChange={handleFormChange} required
              placeholder="user@restaurant.com"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-300" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password {editingId ? '(leave blank to keep current)' : '*'}
            </label>
            <input name="password" type="password" value={form.password} onChange={handleFormChange}
              required={!editingId} placeholder="••••••"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-300" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Role *</label>
            <select name="role" value={form.role} onChange={handleFormChange}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-300 bg-white">
              <option value="admin">👨‍💼 Admin</option>
              <option value="waiter">🤵 Waiter</option>
              <option value="kitchen">👨‍🍳 Kitchen</option>
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" fullWidth onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" fullWidth>{editingId ? '💾 Save' : '➕ Add User'}</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete User" size="sm">
        <p className="text-gray-600 mb-6">Are you sure you want to remove this user?</p>
        <div className="flex gap-3">
          <Button variant="secondary" fullWidth onClick={() => setDeleteConfirm(null)}>Cancel</Button>
          <Button variant="danger" fullWidth onClick={() => { deleteUser(deleteConfirm); setDeleteConfirm(null); }}>
            Delete User
          </Button>
        </div>
      </Modal>
    </div>
  );
}

export default ManageUsers;
