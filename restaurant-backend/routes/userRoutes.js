// =============================================================
// routes/userRoutes.js — User Management Routes (Admin Only)
// =============================================================
// Base path: /api/users
// ALL routes require admin role
//
// Route Summary:
//   GET    /api/users      → List all users
//   POST   /api/users      → Create user
//   PUT    /api/users/:id  → Update user
//   DELETE /api/users/:id  → Delete user
// =============================================================

const express = require('express');
const router  = express.Router();
const { protect, restrictTo } = require('../middleware/auth');
const {
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
} = require('../controllers/userController');

// All user management requires admin role
// We chain middleware: protect first (check logged in), then restrictTo (check role)
router.get('/',     protect, restrictTo('admin'), getAllUsers);
router.post('/',    protect, restrictTo('admin'), createUser);
router.put('/:id',  protect, restrictTo('admin'), updateUser);
router.delete('/:id', protect, restrictTo('admin'), deleteUser);

module.exports = router;
