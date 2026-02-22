// =============================================================
// routes/orderRoutes.js — Order Routes
// =============================================================
// Base path: /api/orders
//
// Route Summary:
//   GET    /api/orders          → All orders (admin + kitchen)
//   GET    /api/orders/stats    → Sales statistics (admin only)
//   GET    /api/orders/:id      → Single order with items
//   POST   /api/orders          → Create order (waiter)
//   PATCH  /api/orders/:id/status → Update status (kitchen + waiter)
//   DELETE /api/orders/:id      → Delete order (admin)
//
// IMPORTANT: /stats must come BEFORE /:id
// Otherwise Express reads "stats" as the :id parameter!
// =============================================================

const express = require('express');
const router  = express.Router();
const { protect, restrictTo } = require('../middleware/auth');
const {
  getAllOrders,
  getOrder,
  createOrder,
  updateOrderStatus,
  deleteOrder,
  getStats,
} = require('../controllers/orderController');

// IMPORTANT: Specific routes BEFORE parameterized routes!
// /stats must be defined before /:id
router.get('/stats', protect, restrictTo('admin'), getStats);

// All orders — admin and kitchen can see all orders
router.get('/', protect, restrictTo('admin', 'kitchen', 'waiter'), getAllOrders);

// Single order — any logged-in staff
router.get('/:id', protect, getOrder);

// Create order — waiter creates it
router.post('/', protect, restrictTo('waiter', 'admin'), createOrder);

// Update status — kitchen marks as preparing/ready, waiter marks as completed
router.patch('/:id/status', protect, restrictTo('kitchen', 'waiter', 'admin'), updateOrderStatus);

// Delete — admin only
router.delete('/:id', protect, restrictTo('admin'), deleteOrder);

module.exports = router;
