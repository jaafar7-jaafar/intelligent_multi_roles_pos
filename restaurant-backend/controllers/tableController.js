// =============================================================
// controllers/tableController.js — Restaurant Tables CRUD
// =============================================================
// Manages physical restaurant tables:
//   GET   /api/tables         → List all tables
//   POST  /api/tables         → Create table (admin)
//   PATCH /api/tables/:id/status → Update table status
//   PUT   /api/tables/:id     → Update table details
//   DELETE /api/tables/:id    → Delete table (admin)
// =============================================================

const pool = require('../config/db');

// =============================================================
// getAllTables — GET /api/tables
// =============================================================
const getAllTables = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM tables_layout ORDER BY id ASC'
    );

    res.status(200).json({
      success: true,
      count: rows.length,
      data: rows,
    });

  } catch (error) {
    console.error('getAllTables error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// =============================================================
// createTable — POST /api/tables
// =============================================================
const createTable = async (req, res) => {
  try {
    const { name, seats } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Table name is required' });
    }

    const [result] = await pool.execute(
      'INSERT INTO tables_layout (name, seats, status) VALUES (?, ?, ?)',
      [name, parseInt(seats) || 4, 'free']
    );

    const [newTable] = await pool.execute(
      'SELECT * FROM tables_layout WHERE id = ?', [result.insertId]
    );

    res.status(201).json({ success: true, data: newTable[0] });

  } catch (error) {
    console.error('createTable error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// =============================================================
// updateTableStatus — PATCH /api/tables/:id/status
// =============================================================
// Changes table status between 'free' and 'occupied'
// Called when: waiter creates an order, or order is completed
// =============================================================
const updateTableStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate the status value
    if (!['free', 'occupied'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be 'free' or 'occupied'",
      });
    }

    const [result] = await pool.execute(
      'UPDATE tables_layout SET status = ? WHERE id = ?',
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Table not found' });
    }

    const [updated] = await pool.execute(
      'SELECT * FROM tables_layout WHERE id = ?', [id]
    );

    res.status(200).json({ success: true, data: updated[0] });

  } catch (error) {
    console.error('updateTableStatus error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// =============================================================
// updateTable — PUT /api/tables/:id
// =============================================================
const updateTable = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, seats } = req.body;

    const [result] = await pool.execute(
      'UPDATE tables_layout SET name = ?, seats = ? WHERE id = ?',
      [name, parseInt(seats) || 4, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Table not found' });
    }

    const [updated] = await pool.execute(
      'SELECT * FROM tables_layout WHERE id = ?', [id]
    );

    res.status(200).json({ success: true, data: updated[0] });

  } catch (error) {
    console.error('updateTable error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// =============================================================
// deleteTable — DELETE /api/tables/:id
// =============================================================
const deleteTable = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.execute(
      'DELETE FROM tables_layout WHERE id = ?', [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Table not found' });
    }

    res.status(200).json({ success: true, message: 'Table deleted' });

  } catch (error) {
    console.error('deleteTable error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getAllTables, createTable, updateTableStatus, updateTable, deleteTable };
