// ============================================================
// ManageMenu.js - Admin Menu Management Page
// ============================================================
// Admin can:
//   - View all menu items
//   - Add new items (form in a modal)
//   - Edit existing items
//   - Delete items
//   - Toggle availability (on/off)
//   - Filter by category
//
// All changes are in local state only (resets on refresh).
// ============================================================

import React, { useState } from 'react';
import { useGlobal } from '../../context/GlobalContext';
import Modal from '../../components/modals/Modal';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';

// ── EMPTY FORM STATE ─────────────────────────────────────
// Default values for the add/edit form
const EMPTY_FORM = {
  name: '',
  categoryId: '',
  price: '',
  description: '',
  image: '',
  available: true,
};

function ManageMenu() {
  const {
    menuItems,
    categories,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    toggleMenuItemAvailability,
  } = useGlobal();

  // ── LOCAL STATE ──────────────────────────────────────────
  const [isModalOpen, setIsModalOpen] = useState(false);  // Show/hide the form modal
  const [editingItem, setEditingItem] = useState(null);    // Which item is being edited (null = adding new)
  const [form, setForm] = useState(EMPTY_FORM);            // Current form values
  const [filterCategory, setFilterCategory] = useState('all'); // Category filter
  const [searchQuery, setSearchQuery] = useState('');      // Search input
  const [deleteConfirm, setDeleteConfirm] = useState(null); // ID of item to delete

  // ── FILTERING LOGIC ──────────────────────────────────────
  const filteredItems = menuItems.filter((item) => {
    // Check if item matches the category filter
    const matchesCategory =
      filterCategory === 'all' || item.categoryId === parseInt(filterCategory);
    // Check if item name includes the search query (case-insensitive)
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase());
    // Both conditions must be true
    return matchesCategory && matchesSearch;
  });

  // ── OPEN MODAL FOR ADDING NEW ITEM ───────────────────────
  const openAddModal = () => {
    setEditingItem(null);    // No item = we're adding
    setForm(EMPTY_FORM);     // Reset form to empty
    setIsModalOpen(true);
  };

  // ── OPEN MODAL FOR EDITING EXISTING ITEM ────────────────
  const openEditModal = (item) => {
    setEditingItem(item);    // Remember which item we're editing
    // Pre-fill form with item's current data
    setForm({
      name: item.name,
      categoryId: item.categoryId,
      price: item.price,
      description: item.description || '',
      image: item.image || '',
      available: item.available,
    });
    setIsModalOpen(true);
  };

  // ── HANDLE FORM INPUT CHANGE ─────────────────────────────
  // This single function handles ALL form inputs
  // e.target.name = the input's name attribute
  // e.target.value = what the user typed
  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      // For checkboxes, use 'checked'; for everything else, use 'value'
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // ── HANDLE FORM SUBMIT ───────────────────────────────────
  const handleSubmit = (e) => {
    e.preventDefault(); // Prevent page refresh

    const itemData = {
      ...form,
      categoryId: parseInt(form.categoryId), // Convert string to number
      price: parseFloat(form.price),          // Convert string to decimal number
    };

    if (editingItem) {
      // Editing: update the existing item
      updateMenuItem(editingItem.id, itemData);
    } else {
      // Adding: create a new item
      addMenuItem(itemData);
    }

    setIsModalOpen(false); // Close the modal
  };

  // ── GET CATEGORY NAME BY ID ──────────────────────────────
  const getCategoryName = (categoryId) => {
    const cat = categories.find((c) => c.id === categoryId);
    return cat ? cat.name : 'Unknown';
  };

  return (
    <div className="space-y-6">

      {/* ── PAGE HEADER ────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Manage Menu</h1>
          <p className="text-gray-500 text-sm mt-1">{menuItems.length} items total</p>
        </div>
        <Button onClick={openAddModal}>
          ➕ Add New Item
        </Button>
      </div>

      {/* ── FILTERS BAR ────────────────────────────────── */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex flex-col sm:flex-row gap-3">
        {/* Search input */}
        <input
          type="text"
          placeholder="🔍 Search items..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1 px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-300"
        />
        {/* Category filter dropdown */}
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-300 bg-white"
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.icon} {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* ── MENU ITEMS TABLE ───────────────────────────── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Table - hidden on very small screens, use cards instead */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Item</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden sm:table-cell">Category</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Price</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="text-right px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                  {/* Item name + description */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {/* Small thumbnail image */}
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xl">🍽️</div>
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800 text-sm">{item.name}</p>
                        {item.description && (
                          <p className="text-xs text-gray-400 truncate max-w-xs">{item.description}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  {/* Category */}
                  <td className="px-6 py-4 hidden sm:table-cell">
                    <span className="text-sm text-gray-600">{getCategoryName(item.categoryId)}</span>
                  </td>
                  {/* Price */}
                  <td className="px-6 py-4">
                    <span className="font-semibold text-gray-800">${item.price.toFixed(2)}</span>
                  </td>
                  {/* Availability toggle */}
                  <td className="px-6 py-4">
                    <button
                      onClick={() => toggleMenuItemAvailability(item.id)}
                      className="flex items-center gap-1.5"
                    >
                      <Badge
                        status={item.available ? 'available' : 'unavailable'}
                        label={item.available ? 'Available' : 'Unavailable'}
                      />
                    </button>
                  </td>
                  {/* Action buttons */}
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="secondary" size="sm" onClick={() => openEditModal(item)}>
                        ✏️ Edit
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => setDeleteConfirm(item.id)}>
                        🗑️
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Empty state */}
          {filteredItems.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <div className="text-5xl mb-3">🔍</div>
              <p>No items found</p>
            </div>
          )}
        </div>
      </div>

      {/* ── ADD/EDIT MODAL ──────────────────────────────── */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? '✏️ Edit Menu Item' : '➕ Add New Item'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Item Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Item Name *</label>
            <input
              name="name"
              value={form.name}
              onChange={handleFormChange}
              required
              placeholder="e.g., Grilled Salmon"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-300"
            />
          </div>

          {/* Category + Price - side by side on medium screens */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
              <select
                name="categoryId"
                value={form.categoryId}
                onChange={handleFormChange}
                required
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-300 bg-white"
              >
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.icon} {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price ($) *</label>
              <input
                name="price"
                type="number"
                step="0.01"
                min="0"
                value={form.price}
                onChange={handleFormChange}
                required
                placeholder="0.00"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-300"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleFormChange}
              placeholder="Short description of the dish..."
              rows={3}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-300 resize-none"
            />
          </div>

          {/* Image URL */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
            <input
              name="image"
              value={form.image}
              onChange={handleFormChange}
              placeholder="https://example.com/image.jpg"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-300"
            />
            {/* Image preview - only show if URL is provided */}
            {form.image && (
              <div className="mt-2 h-24 w-full bg-gray-100 rounded-xl overflow-hidden">
                <img src={form.image} alt="Preview" className="w-full h-full object-cover" />
              </div>
            )}
          </div>

          {/* Available Toggle */}
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              name="available"
              id="available"
              checked={form.available}
              onChange={handleFormChange}
              className="w-4 h-4 accent-violet-600"
            />
            <label htmlFor="available" className="text-sm font-medium text-gray-700">
              Item is available for ordering
            </label>
          </div>

          {/* Form Buttons */}
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" fullWidth onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" fullWidth>
              {editingItem ? '💾 Save Changes' : '➕ Add Item'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* ── DELETE CONFIRMATION MODAL ───────────────────── */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="🗑️ Delete Item"
        size="sm"
      >
        <p className="text-gray-600 mb-6">
          Are you sure you want to delete this item? This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <Button variant="secondary" fullWidth onClick={() => setDeleteConfirm(null)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            fullWidth
            onClick={() => {
              deleteMenuItem(deleteConfirm);
              setDeleteConfirm(null);
            }}
          >
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}

export default ManageMenu;
