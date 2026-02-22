// =============================================================
// routes/tableRoutes.js — Restaurant Table Routes
// =============================================================
// Base path: /api/tables
//
// Route Summary:
//   GET    /api/tables              → Get all tables (any logged-in user)
//   POST   /api/tables              → Create table (admin)
//   PUT    /api/tables/:id          → Update table info (admin)
//   PATCH  /api/tables/:id/status   → Change table status (waiter/admin)
//   DELETE /api/tables/:id          → Delete table (admin)
// =============================================================

const express = require('express');
const router  = express.Router();
const { protect, restrictTo } = require('../middleware/auth');
const {
  getAllTables,
  createTable,
  updateTableStatus,
  updateTable,
  deleteTable,
} = require('../controllers/tableController');

// Get all tables — any logged-in staff member can see tables
router.get('/', protect, getAllTables);

// Admin only: create, update, delete tables
router.post('/', protect, restrictTo('admin'), createTable);
router.put('/:id', protect, restrictTo('admin'), updateTable);
router.delete('/:id', protect, restrictTo('admin'), deleteTable);

// Waiter and admin can change table status
// When a waiter creates an order, the table becomes occupied
router.patch('/:id/status', protect, restrictTo('admin', 'waiter'), updateTableStatus);

module.exports = router;
