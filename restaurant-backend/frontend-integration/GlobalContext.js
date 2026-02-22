// =============================================================
// frontend-integration/GlobalContext.js
// =============================================================
// REPLACE your existing src/context/GlobalContext.js with this file.
//
// DIFFERENCE FROM ORIGINAL:
//   Before: used local JSON files for data, changes were in-memory only
//   Now:    fetches data from the real backend API
//           all CRUD operations call the backend and persist to MySQL
//
// KEY CONCEPTS:
//   - useEffect with [] = fetch data once when component mounts
//   - loading = true while waiting for data
//   - error = string if something went wrong
//   - All data functions are async (they wait for API response)
// =============================================================

import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import api from '../services/api';

const GlobalContext = createContext(null);

export function GlobalProvider({ children }) {

  // ── STATE ──────────────────────────────────────────────
  const [menuItems,   setMenuItems]   = useState([]);
  const [categories,  setCategories]  = useState([]);
  const [tables,      setTables]      = useState([]);
  const [orders,      setOrders]      = useState([]);
  const [users,       setUsers]       = useState([]);
  const [loading,     setLoading]     = useState(true);  // True while fetching initial data
  const [error,       setError]       = useState(null);  // Holds error message if fetch fails

  // ── FETCH ALL DATA ON APP LOAD ─────────────────────────
  // useCallback memoizes the function so it doesn't recreate on every render
  const fetchAllData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Promise.all() runs multiple async operations simultaneously (faster!)
      // Instead of waiting for each one to finish before starting the next,
      // they all run at the same time.
      const [menuRes, catRes, tableRes, orderRes] = await Promise.all([
        api.menu.getAll(),
        api.categories.getAll(),
        api.tables.getAll(),
        api.orders.getAll(),
      ]);

      if (menuRes.success)   setMenuItems(menuRes.data);
      if (catRes.success)    setCategories(catRes.data);
      if (tableRes.success)  setTables(tableRes.data);
      if (orderRes.success)  setOrders(orderRes.data);

    } catch (err) {
      console.error('Failed to load data:', err);
      setError('Failed to connect to backend. Make sure the server is running.');
    } finally {
      setLoading(false);
    }
  }, []);

  // useEffect with [] = run once when the app first loads
  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // ── MENU FUNCTIONS ─────────────────────────────────────

  const addMenuItem = async (item) => {
    const res = await api.menu.create(item);
    if (res.success) {
      setMenuItems(prev => [...prev, res.data]);
    }
    return res;
  };

  const updateMenuItem = async (id, data) => {
    const res = await api.menu.update(id, data);
    if (res.success) {
      setMenuItems(prev => prev.map(m => m.id === id ? res.data : m));
    }
    return res;
  };

  const deleteMenuItem = async (id) => {
    const res = await api.menu.delete(id);
    if (res.success) {
      setMenuItems(prev => prev.filter(m => m.id !== id));
    }
    return res;
  };

  const toggleMenuItemAvailability = async (id) => {
    const res = await api.menu.toggle(id);
    if (res.success) {
      setMenuItems(prev => prev.map(m => m.id === id ? res.data : m));
    }
    return res;
  };

  // ── ORDER FUNCTIONS ────────────────────────────────────

  const createOrder = async (orderData) => {
    const res = await api.orders.create(orderData);
    if (res.success) {
      setOrders(prev => [...prev, res.data]);
      // Update table status locally too (for immediate UI update)
      setTables(prev =>
        prev.map(t => t.id === orderData.table_id ? { ...t, status: 'occupied' } : t)
      );
    }
    return res;
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    const res = await api.orders.updateStatus(orderId, newStatus);
    if (res.success) {
      setOrders(prev =>
        prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o)
      );
      // If completed, free the table locally
      if (newStatus === 'completed') {
        const order = orders.find(o => o.id === orderId);
        if (order) {
          setTables(prev =>
            prev.map(t => t.id === order.table_id ? { ...t, status: 'free' } : t)
          );
        }
      }
    }
    return res;
  };

  // ── TABLE FUNCTIONS ────────────────────────────────────

  const updateTableStatus = async (tableId, status) => {
    const res = await api.tables.updateStatus(tableId, status);
    if (res.success) {
      setTables(prev => prev.map(t => t.id === tableId ? res.data : t));
    }
    return res;
  };

  // ── USER FUNCTIONS ─────────────────────────────────────

  const fetchUsers = async () => {
    const res = await api.users.getAll();
    if (res.success) setUsers(res.data);
  };

  const addUser = async (userData) => {
    const res = await api.users.create(userData);
    if (res.success) {
      setUsers(prev => [...prev, res.data]);
    }
    return res;
  };

  const updateUser = async (id, userData) => {
    const res = await api.users.update(id, userData);
    if (res.success) {
      setUsers(prev => prev.map(u => u.id === id ? res.data : u));
    }
    return res;
  };

  const deleteUser = async (id) => {
    const res = await api.users.delete(id);
    if (res.success) {
      setUsers(prev => prev.filter(u => u.id !== id));
    }
    return res;
  };

  return (
    <GlobalContext.Provider value={{
      // Data
      menuItems, categories, tables, orders, users,
      loading, error,
      // Helpers
      refreshData: fetchAllData,
      fetchUsers,
      // Menu
      addMenuItem, updateMenuItem, deleteMenuItem, toggleMenuItemAvailability,
      // Orders
      createOrder, updateOrderStatus,
      // Tables
      updateTableStatus,
      // Users
      addUser, updateUser, deleteUser,
    }}>
      {/* Show loading spinner while fetching initial data */}
      {loading ? (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="text-5xl mb-4 animate-bounce">🍴</div>
            <p className="text-gray-600 font-medium">Loading RestoPOS...</p>
            <p className="text-gray-400 text-sm mt-1">Connecting to server</p>
          </div>
        </div>
      ) : error ? (
        // Show error if backend is not reachable
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
          <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md text-center">
            <div className="text-5xl mb-4">⚠️</div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">Backend Not Connected</h2>
            <p className="text-gray-500 text-sm mb-4">{error}</p>
            <div className="bg-gray-50 rounded-xl p-4 text-left text-sm">
              <p className="font-semibold text-gray-700 mb-2">To fix this:</p>
              <ol className="list-decimal list-inside space-y-1 text-gray-600">
                <li>Make sure MySQL is running</li>
                <li>Run: <code className="bg-gray-200 px-1 rounded">node database/init.js</code></li>
                <li>Run: <code className="bg-gray-200 px-1 rounded">npm run dev</code></li>
              </ol>
            </div>
            <button
              onClick={fetchAllData}
              className="mt-4 bg-violet-600 text-white px-6 py-2 rounded-xl hover:bg-violet-700 transition-colors"
            >
              🔄 Retry Connection
            </button>
          </div>
        </div>
      ) : children}
    </GlobalContext.Provider>
  );
}

export function useGlobal() {
  return useContext(GlobalContext);
}
