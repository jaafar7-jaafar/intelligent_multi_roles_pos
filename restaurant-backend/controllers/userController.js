// =============================================================
// controllers/userController.js — User Management (Admin Only)
// =============================================================
// Admin can:
//   GET    /api/users       → List all users
//   POST   /api/users       → Create user
//   PUT    /api/users/:id   → Update user
//   DELETE /api/users/:id   → Delete user
// =============================================================

const bcrypt = require('bcryptjs');
const pool   = require('../config/db');

// =============================================================
// getAllUsers — GET /api/users
// =============================================================
const getAllUsers = async (req, res) => {
  try {
    // SELECT specific columns — NEVER select password in a list
    const [rows] = await pool.execute(
      'SELECT id, name, email, role, active, created_at FROM users ORDER BY id ASC'
    );

    res.status(200).json({
      success: true,
      count: rows.length,
      data: rows,
    });

  } catch (error) {
    console.error('getAllUsers error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// =============================================================
// createUser — POST /api/users
// =============================================================
const createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Validate required fields
    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, password, and role are required',
      });
    }

    // Check if email already exists
    const [existing] = await pool.execute(
      'SELECT id FROM users WHERE email = ?', [email]
    );
    if (existing.length > 0) {
      return res.status(409).json({
        // 409 Conflict = duplicate resource
        success: false,
        message: 'A user with this email already exists',
      });
    }

    // Hash the password before storing
    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, role]
    );

    // Return the new user without password
    const [newUser] = await pool.execute(
      'SELECT id, name, email, role, active, created_at FROM users WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: 'User created',
      data: newUser[0],
    });

  } catch (error) {
    console.error('createUser error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// =============================================================
// updateUser — PUT /api/users/:id
// =============================================================
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role, active, password } = req.body;

    // Build query based on whether a new password was provided
    if (password) {
      // If changing password, hash it first
      const hashedPassword = await bcrypt.hash(password, 10);
      await pool.execute(
        'UPDATE users SET name = ?, email = ?, role = ?, active = ?, password = ? WHERE id = ?',
        [name, email, role, active ? 1 : 0, hashedPassword, id]
      );
    } else {
      // Update everything except password
      await pool.execute(
        'UPDATE users SET name = ?, email = ?, role = ?, active = ? WHERE id = ?',
        [name, email, role, active ? 1 : 0, id]
      );
    }

    const [updated] = await pool.execute(
      'SELECT id, name, email, role, active, created_at FROM users WHERE id = ?', [id]
    );

    if (updated.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({ success: true, data: updated[0] });

  } catch (error) {
    console.error('updateUser error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// =============================================================
// deleteUser — DELETE /api/users/:id
// =============================================================
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Prevent deleting yourself
    if (parseInt(id) === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "You can't delete your own account",
      });
    }

    const [result] = await pool.execute(
      'DELETE FROM users WHERE id = ?', [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({ success: true, message: 'User deleted' });

  } catch (error) {
    console.error('deleteUser error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getAllUsers, createUser, updateUser, deleteUser };
