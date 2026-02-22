// =============================================================
// controllers/categoryController.js — Category CRUD
// =============================================================
// CRUD = Create, Read, Update, Delete
// These are the 4 basic operations for any data entity.
//
// HTTP methods map to CRUD:
//   GET    → Read (fetch data)
//   POST   → Create (add new data)
//   PUT    → Update (replace entire record)
//   PATCH  → Update (partial update)
//   DELETE → Delete (remove data)
// =============================================================

const pool = require('../config/db');

// =============================================================
// getAllCategories — GET /api/categories
// =============================================================
// Returns ALL categories (public, no auth needed)
// =============================================================
const getAllCategories = async (req, res) => {
  try {
    // Simple SELECT — get everything from categories table
    const [rows] = await pool.execute(
      'SELECT * FROM categories ORDER BY id ASC'
    );

    res.status(200).json({
      success: true,
      count: rows.length,   // How many results
      data: rows,           // The actual data array
    });

  } catch (error) {
    console.error('getAllCategories error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// =============================================================
// createCategory — POST /api/categories
// =============================================================
// Admin only: Add a new menu category
// =============================================================
const createCategory = async (req, res) => {
  try {
    const { name, icon, color } = req.body;

    // Validate required fields
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required',
      });
    }

    // INSERT INTO adds a new row
    // result.insertId = the auto-generated ID of the new row
    const [result] = await pool.execute(
      'INSERT INTO categories (name, icon, color) VALUES (?, ?, ?)',
      [name, icon || '🍽️', color || 'bg-gray-100 text-gray-700']
    );

    // Fetch the newly created category to return it
    const [newCategory] = await pool.execute(
      'SELECT * FROM categories WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({
      // 201 Created = resource was successfully created
      success: true,
      message: 'Category created',
      data: newCategory[0],
    });

  } catch (error) {
    console.error('createCategory error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// =============================================================
// updateCategory — PUT /api/categories/:id
// =============================================================
// :id = URL parameter, e.g., /api/categories/3
// We access it with: req.params.id
// =============================================================
const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;  // Get the ID from the URL
    const { name, icon, color } = req.body;

    // UPDATE changes existing rows
    // WHERE id = ? ensures we only update ONE specific row
    const [result] = await pool.execute(
      'UPDATE categories SET name = ?, icon = ?, color = ? WHERE id = ?',
      [name, icon, color, id]
    );

    // affectedRows = how many rows were changed
    // If 0, the category with that ID doesn't exist
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    // Return the updated category
    const [updated] = await pool.execute(
      'SELECT * FROM categories WHERE id = ?', [id]
    );

    res.status(200).json({ success: true, data: updated[0] });

  } catch (error) {
    console.error('updateCategory error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// =============================================================
// deleteCategory — DELETE /api/categories/:id
// =============================================================
const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.execute(
      'DELETE FROM categories WHERE id = ?', [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    // 200 with a success message (some APIs return 204 No Content)
    res.status(200).json({ success: true, message: 'Category deleted' });

  } catch (error) {
    console.error('deleteCategory error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getAllCategories, createCategory, updateCategory, deleteCategory };
