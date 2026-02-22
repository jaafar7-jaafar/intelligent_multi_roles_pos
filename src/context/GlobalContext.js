import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import api from '../services/api';

const GlobalContext = createContext(null);

export function GlobalProvider({ children }) {
  const [menuItems,  setMenuItems]  = useState([]);
  const [categories, setCategories] = useState([]);
  const [tables,     setTables]     = useState([]);
  const [orders,     setOrders]     = useState([]);
  const [users,      setUsers]      = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(null);

  const normalizeMenuItem = (item) => ({
    ...item,
    price:      parseFloat(item.price),
    available:  item.available === 1 || item.available === true,
    categoryId: item.category_id || item.categoryId,
  });

  const normalizeOrder = (order) => ({
    ...order,
    total: parseFloat(order.total) || 0,
    items: order.items || [],
  });

  // Full initial load (shows loading screen)
  const fetchAllData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [menuRes, catRes] = await Promise.all([
        api.menu.getAll(),
        api.categories.getAll(),
      ]);
      if (menuRes.success) setMenuItems(menuRes.data.map(normalizeMenuItem));
      if (catRes.success)  setCategories(catRes.data);

      const savedUser = localStorage.getItem('pos_user');
      if (savedUser) {
        const [tableRes, orderRes] = await Promise.all([
          api.tables.getAll(),
          api.orders.getAll(),
        ]);
        if (tableRes.success) setTables(tableRes.data);
        if (orderRes.success) setOrders(orderRes.data.map(normalizeOrder));
      }
    } catch (err) {
      console.error('Failed to load data:', err);
      setError('Failed to connect to backend. Make sure the server is running.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Silent orders-only refresh (used by polling — no loading screen)
  const refreshOrders = useCallback(async () => {
    try {
      const savedUser = localStorage.getItem('pos_user');
      if (!savedUser) return;
      const [orderRes, tableRes] = await Promise.all([
        api.orders.getAll(),
        api.tables.getAll(),
      ]);
      if (orderRes.success) setOrders(orderRes.data.map(normalizeOrder));
      if (tableRes.success) setTables(tableRes.data);
    } catch (err) {
      console.warn('Poll refresh failed:', err.message);
    }
  }, []);

  useEffect(() => { fetchAllData(); }, [fetchAllData]);

  // ── MENU ──────────────────────────────────────────────────
  const addMenuItem = async (item) => {
    const payload = { ...item, category_id: item.categoryId || item.category_id };
    const res = await api.menu.create(payload);
    if (res.success) setMenuItems(prev => [...prev, normalizeMenuItem(res.data)]);
    return res;
  };

  const updateMenuItem = async (id, data) => {
    const payload = { ...data, category_id: data.categoryId || data.category_id };
    const res = await api.menu.update(id, payload);
    if (res.success) setMenuItems(prev => prev.map(m => m.id === id ? normalizeMenuItem(res.data) : m));
    return res;
  };

  const deleteMenuItem = async (id) => {
    const res = await api.menu.delete(id);
    if (res.success) setMenuItems(prev => prev.filter(m => m.id !== id));
    return res;
  };

  const toggleMenuItemAvailability = async (id) => {
    const res = await api.menu.toggle(id);
    if (res.success) setMenuItems(prev => prev.map(m => m.id === id ? normalizeMenuItem(res.data) : m));
    return res;
  };

  // ── ORDERS ────────────────────────────────────────────────
  const createOrder = async (orderData) => {
    const payload = {
      table_id:   orderData.tableId   || orderData.table_id,
      table_name: orderData.tableName || orderData.table_name,
      items: (orderData.items || []).map(item => ({
        menu_item_id: item.menuItemId || item.menu_item_id,
        name:     item.name,
        price:    item.price,
        quantity: item.quantity,
        notes:    item.notes || '',
      })),
    };
    const res = await api.orders.create(payload);
    if (res.success) {
      setOrders(prev => [...prev, normalizeOrder(res.data)]);
      setTables(prev => prev.map(t =>
        t.id === payload.table_id ? { ...t, status: 'occupied' } : t
      ));
    }
    return res;
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    const res = await api.orders.updateStatus(orderId, newStatus);
    if (res.success) {
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      if (newStatus === 'completed') {
        const order = orders.find(o => o.id === orderId);
        if (order) {
          const tableId = order.table_id || order.tableId;
          setTables(prev => prev.map(t => t.id === tableId ? { ...t, status: 'free' } : t));
        }
      }
    }
    return res;
  };

  // ── TABLES ────────────────────────────────────────────────
  const updateTableStatus = async (tableId, status) => {
    const res = await api.tables.updateStatus(tableId, status);
    if (res.success) setTables(prev => prev.map(t => t.id === tableId ? res.data : t));
    return res;
  };

  // ── USERS ─────────────────────────────────────────────────
  const fetchUsers = async () => {
    const res = await api.users.getAll();
    if (res.success) setUsers(res.data);
  };

  const addUser = async (userData) => {
    const res = await api.users.create(userData);
    if (res.success) setUsers(prev => [...prev, res.data]);
    return res;
  };

  const updateUser = async (id, userData) => {
    const res = await api.users.update(id, userData);
    if (res.success) setUsers(prev => prev.map(u => u.id === id ? res.data : u));
    return res;
  };

  const deleteUser = async (id) => {
    const res = await api.users.delete(id);
    if (res.success) setUsers(prev => prev.filter(u => u.id !== id));
    return res;
  };

  return (
    <GlobalContext.Provider value={{
      menuItems, categories, tables, orders, users,
      loading, error,
      refreshData: fetchAllData,
      refreshOrders,
      fetchUsers,
      addMenuItem, updateMenuItem, deleteMenuItem, toggleMenuItemAvailability,
      createOrder, updateOrderStatus,
      updateTableStatus,
      addUser, updateUser, deleteUser,
    }}>
      {loading ? (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="text-5xl mb-4 animate-bounce">🍴</div>
            <p className="text-gray-600 font-medium">Loading RestoPOS...</p>
            <p className="text-gray-400 text-sm mt-1">Connecting to server</p>
          </div>
        </div>
      ) : error ? (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
          <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md text-center">
            <div className="text-5xl mb-4">⚠️</div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">Backend Not Connected</h2>
            <p className="text-gray-500 text-sm mb-4">{error}</p>
            <div className="bg-gray-50 rounded-xl p-4 text-left text-sm">
              <p className="font-semibold text-gray-700 mb-2">To fix this:</p>
              <ol className="list-decimal list-inside space-y-1 text-gray-600">
                <li>Make sure MySQL is running in XAMPP</li>
                <li>Run: <code className="bg-gray-200 px-1 rounded">npm run dev</code> in the backend folder</li>
              </ol>
            </div>
            <button onClick={fetchAllData}
              className="mt-4 bg-violet-600 text-white px-6 py-2 rounded-xl hover:bg-violet-700 transition-colors">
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