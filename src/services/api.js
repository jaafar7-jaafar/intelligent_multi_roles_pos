// =============================================================
// src/services/api.js — Frontend API Service
// =============================================================
// This file lives in your REACT frontend (src/services/api.js)
// 
// PURPOSE:
//   Instead of writing fetch() calls scattered everywhere in components,
//   we put ALL backend communication in one place.
//
// HOW IT WORKS:
//   1. All functions here call the Node.js backend
//   2. They automatically attach the JWT token to requests
//   3. They handle errors consistently
//   4. Components just call: api.menu.getAll() or api.auth.login(...)
//
// This pattern is called a "Service Layer" or "API Client"
// =============================================================

// The backend URL — matches what's in the backend's .env
// In development: http://localhost:5000
const BASE_URL = 'http://192.168.0.187:5000/api';

// =============================================================
// getToken() — Helper
// =============================================================
// Gets the JWT token from localStorage
// The token was saved there when the user logged in
// =============================================================
const getToken = () => {
  // We store user object in localStorage under 'pos_user'
  const user = localStorage.getItem('pos_user');
  if (!user) return null;
  try {
    // Parse the JSON string back to an object and get the token
    return JSON.parse(user).token;
  } catch {
    return null;
  }
};

// =============================================================
// request() — Core Fetch Function
// =============================================================
// All API calls go through this function.
// It automatically:
//   - Adds the base URL
//   - Sets Content-Type header
//   - Adds Authorization header with JWT token
//   - Parses the JSON response
//   - Throws a clear error if something goes wrong
// =============================================================
const request = async (endpoint, options = {}) => {
  const token = getToken();

  // Build headers
  const headers = {
    'Content-Type': 'application/json',
    // If we have a token, add the Authorization header
    // Backend reads: req.headers['authorization']
    ...(token && { Authorization: `Bearer ${token}` }),
    // Spread any extra headers passed in options
    ...options.headers,
  };

  try {
    // fetch() = browser's built-in HTTP request function
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    // Parse the JSON response body
    const data = await response.json();

    // If the HTTP status code indicates an error (4xx or 5xx)
    // throw an error with the server's error message
    if (!response.ok) {
      throw new Error(data.message || `HTTP Error: ${response.status}`);
    }

    return data;

  } catch (error) {
    // Re-throw the error so calling code can handle it
    throw error;
  }
};

// =============================================================
// API SERVICE OBJECT
// =============================================================
// Organized by feature. Usage examples:
//   const data = await api.auth.login('admin@demo.com', '123456')
//   const menu = await api.menu.getAll()
//   await api.orders.updateStatus(3, 'preparing')
// =============================================================
const api = {

  // ── AUTH ────────────────────────────────────────────────
  auth: {
    // Login: POST /api/auth/login
    login: (email, password) =>
      request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),

    // Get current user: GET /api/auth/me
    getMe: () => request('/auth/me'),
  },

  // ── MENU ────────────────────────────────────────────────
  menu: {
    // Get all items (optionally filter by category)
    getAll: (categoryId = null) =>
      request(`/menu${categoryId ? `?category=${categoryId}` : ''}`),

    // Get single item
    getOne: (id) => request(`/menu/${id}`),

    // Create new item (admin)
    create: (itemData) =>
      request('/menu', {
        method: 'POST',
        body: JSON.stringify(itemData),
      }),

    // Update item (admin)
    update: (id, itemData) =>
      request(`/menu/${id}`, {
        method: 'PUT',
        body: JSON.stringify(itemData),
      }),

    // Toggle availability on/off (admin)
    toggle: (id) =>
      request(`/menu/${id}/toggle`, { method: 'PATCH' }),

    // Delete item (admin)
    delete: (id) =>
      request(`/menu/${id}`, { method: 'DELETE' }),
  },

  // ── CATEGORIES ──────────────────────────────────────────
  categories: {
    getAll: () => request('/categories'),

    create: (data) =>
      request('/categories', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    update: (id, data) =>
      request(`/categories/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),

    delete: (id) =>
      request(`/categories/${id}`, { method: 'DELETE' }),
  },

  // ── TABLES ──────────────────────────────────────────────
  tables: {
    getAll: () => request('/tables'),

    create: (data) =>
      request('/tables', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    updateStatus: (id, status) =>
      request(`/tables/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),

    update: (id, data) =>
      request(`/tables/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),

    delete: (id) =>
      request(`/tables/${id}`, { method: 'DELETE' }),
  },

  // ── ORDERS ──────────────────────────────────────────────
  orders: {
    // Get all orders (optionally filter by status)
    getAll: (status = null) =>
      request(`/orders${status ? `?status=${status}` : ''}`),

    // Get single order with items
    getOne: (id) => request(`/orders/${id}`),

    // Create new order
    create: (orderData) =>
      request('/orders', {
        method: 'POST',
        body: JSON.stringify(orderData),
      }),

    // Update order status (pending → preparing → ready → completed)
    updateStatus: (id, status) =>
      request(`/orders/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),

    // Delete order (admin)
    delete: (id) =>
      request(`/orders/${id}`, { method: 'DELETE' }),

    // Get sales statistics for reports
    getStats: () => request('/orders/stats'),
  },

  // ── USERS ───────────────────────────────────────────────
  users: {
    getAll: () => request('/users'),

    create: (userData) =>
      request('/users', {
        method: 'POST',
        body: JSON.stringify(userData),
      }),

    update: (id, userData) =>
      request(`/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(userData),
      }),

    delete: (id) =>
      request(`/users/${id}`, { method: 'DELETE' }),
  },
};

export default api;
