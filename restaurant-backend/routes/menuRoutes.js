// =============================================================
// routes/menuRoutes.js — Menu Item Routes
// =============================================================
// Base path: /api/menu
//
// Route Summary:
//   GET    /api/menu              → Get all items (public)
//   GET    /api/menu/:id          → Get single item (public)
//   POST   /api/menu              → Create item (admin)
//   PUT    /api/menu/:id          → Update item (admin)
//   PATCH  /api/menu/:id/toggle   → Toggle availability (admin)
//   DELETE /api/menu/:id          → Delete item (admin)
//
// NOTE: The /stats route is placed BEFORE /:id routes!
// If we put /:id first, Express would treat "stats" as an ID value.
// Always put specific paths before parameterized paths.
// =============================================================

const express = require('express');
const router  = express.Router();
const { protect, restrictTo } = require('../middleware/auth');
const {
  getAllMenuItems,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  toggleAvailability,
  deleteMenuItem,
} = require('../controllers/menuController');

// Public routes (no login needed — customers see the menu)
router.get('/', getAllMenuItems);
router.get('/:id', getMenuItem);

// Admin-only routes
router.post('/', protect, restrictTo('admin'), createMenuItem);
router.put('/:id', protect, restrictTo('admin'), updateMenuItem);
router.patch('/:id/toggle', protect, restrictTo('admin'), toggleAvailability);
router.delete('/:id', protect, restrictTo('admin'), deleteMenuItem);

module.exports = router;
