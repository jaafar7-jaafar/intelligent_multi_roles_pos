// =============================================================
// routes/categoryRoutes.js — Category Routes
// =============================================================
// Base path: /api/categories
//
// Route Summary:
//   GET    /api/categories      → Get all (public)
//   POST   /api/categories      → Create (admin only)
//   PUT    /api/categories/:id  → Update (admin only)
//   DELETE /api/categories/:id  → Delete (admin only)
// =============================================================

const express    = require('express');
const router     = express.Router();
const { protect, restrictTo } = require('../middleware/auth');
const {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');

// GET all categories — public, no login needed
// A customer browsing the public menu needs to see categories
router.get('/', getAllCategories);

// POST create — admin only
// protect = must be logged in
// restrictTo('admin') = must have admin role
router.post('/', protect, restrictTo('admin'), createCategory);

// PUT update / DELETE — admin only
// :id = URL parameter, accessible as req.params.id
router.put('/:id', protect, restrictTo('admin'), updateCategory);
router.delete('/:id', protect, restrictTo('admin'), deleteCategory);

module.exports = router;
