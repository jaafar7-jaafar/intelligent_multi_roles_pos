// =============================================================
// controllers/menuController.js — Menu Items CRUD
// =============================================================
// Handles all operations for menu items:
//   GET    /api/menu           → List all items (public)
//   GET    /api/menu/:id       → Get single item
//   POST   /api/menu           → Create item (admin)
//   PUT    /api/menu/:id       → Update item (admin)
//   DELETE /api/menu/:id       → Delete item (admin)
//   PATCH  /api/menu/:id/toggle → Toggle availability (admin)
// =============================================================

const pool = require('../config/db');

// =============================================================
// getAllMenuItems — GET /api/menu
// =============================================================
// Supports optional query param: ?category=3
// Example URL: /api/menu?category=3
// =============================================================
const getAllMenuItems = async (req, res) => {
  try {
    // req.query = URL query parameters (everything after ?)
    // Example: /api/menu?category=3  →  req.query = { category: '3' }
    const { category } = req.query;

    let sql;
    let params;

    if (category) {
      // JOIN = combine data from two tables
      // Here we JOIN menu_items with categories to get category info
      sql = `
        SELECT 
          m.*,
          c.name AS category_name,
          c.icon AS category_icon
        FROM menu_items m
        JOIN categories c ON m.category_id = c.id
        WHERE m.category_id = ?
        ORDER BY m.name ASC
      `;
      params = [category];
    } else {
      sql = `
        SELECT 
          m.*,
          c.name AS category_name,
          c.icon AS category_icon
        FROM menu_items m
        JOIN categories c ON m.category_id = c.id
        ORDER BY m.category_id ASC, m.name ASC
      `;
      params = [];
    }

    const [rows] = await pool.execute(sql, params);

    // Convert MySQL's 0/1 to JavaScript true/false for the "available" field
    // MySQL stores BOOLEAN as TINYINT(1): 0 = false, 1 = true
    const items = rows.map(item => ({
      ...item,
      available: item.available === 1, // Convert 1→true, 0→false
    }));

    res.status(200).json({
      success: true,
      count: items.length,
      data: items,
    });

  } catch (error) {
    console.error('getAllMenuItems error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// =============================================================
// getMenuItem — GET /api/menu/:id
// =============================================================
const getMenuItem = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await pool.execute(
      `SELECT m.*, c.name AS category_name, c.icon AS category_icon
       FROM menu_items m
       JOIN categories c ON m.category_id = c.id
       WHERE m.id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Menu item not found' });
    }

    const item = { ...rows[0], available: rows[0].available === 1 };
    res.status(200).json({ success: true, data: item });

  } catch (error) {
    console.error('getMenuItem error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// =============================================================
// createMenuItem — POST /api/menu
// =============================================================
const createMenuItem = async (req, res) => {
  try {
    // Get all fields from request body
    const { name, description, price, category_id, available, image } = req.body;

    // Validate required fields
    if (!name || !price || !category_id) {
      return res.status(400).json({
        success: false,
        message: 'Name, price, and category_id are required',
      });
    }

    const [result] = await pool.execute(
      `INSERT INTO menu_items (name, description, price, category_id, available, image)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        name,
        description || '',
        parseFloat(price),             // Ensure it's a number
        parseInt(category_id),         // Ensure it's an integer
        available !== false ? 1 : 0,   // Convert boolean to 0/1 for MySQL
        image || null,
      ]
    );

    // Fetch the complete new item with category info
    const [newItem] = await pool.execute(
      `SELECT m.*, c.name AS category_name FROM menu_items m
       JOIN categories c ON m.category_id = c.id
       WHERE m.id = ?`,
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: 'Menu item created',
      data: { ...newItem[0], available: newItem[0].available === 1 },
    });

  } catch (error) {
    console.error('createMenuItem error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// =============================================================
// updateMenuItem — PUT /api/menu/:id
// =============================================================
const updateMenuItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, category_id, available, image } = req.body;

    const [result] = await pool.execute(
      `UPDATE menu_items 
       SET name = ?, description = ?, price = ?, category_id = ?, available = ?, image = ?
       WHERE id = ?`,
      [
        name,
        description || '',
        parseFloat(price),
        parseInt(category_id),
        available ? 1 : 0,
        image || null,
        id,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Menu item not found' });
    }

    const [updated] = await pool.execute(
      `SELECT m.*, c.name AS category_name FROM menu_items m
       JOIN categories c ON m.category_id = c.id WHERE m.id = ?`,
      [id]
    );

    res.status(200).json({
      success: true,
      data: { ...updated[0], available: updated[0].available === 1 },
    });

  } catch (error) {
    console.error('updateMenuItem error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// =============================================================
// toggleAvailability — PATCH /api/menu/:id/toggle
// =============================================================
// Just flips the available field: true→false or false→true
// We use a separate endpoint so we don't need to send all fields
// =============================================================
const toggleAvailability = async (req, res) => {
  try {
    const { id } = req.params;

    // First get the current value
    const [current] = await pool.execute(
      'SELECT available FROM menu_items WHERE id = ?', [id]
    );

    if (current.length === 0) {
      return res.status(404).json({ success: false, message: 'Menu item not found' });
    }

    // Flip the boolean: NOT operator in SQL flips 0↔1
    await pool.execute(
      'UPDATE menu_items SET available = NOT available WHERE id = ?', [id]
    );

    const [updated] = await pool.execute(
      'SELECT * FROM menu_items WHERE id = ?', [id]
    );

    res.status(200).json({
      success: true,
      message: `Item is now ${updated[0].available ? 'available' : 'unavailable'}`,
      data: { ...updated[0], available: updated[0].available === 1 },
    });

  } catch (error) {
    console.error('toggleAvailability error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// =============================================================
// deleteMenuItem — DELETE /api/menu/:id
// =============================================================
const deleteMenuItem = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.execute(
      'DELETE FROM menu_items WHERE id = ?', [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Menu item not found' });
    }

    res.status(200).json({ success: true, message: 'Menu item deleted' });

  } catch (error) {
    console.error('deleteMenuItem error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  getAllMenuItems,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  toggleAvailability,
  deleteMenuItem,
};
