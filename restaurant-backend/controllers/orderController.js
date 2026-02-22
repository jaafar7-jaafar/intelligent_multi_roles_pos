// =============================================================
// controllers/orderController.js — Orders CRUD
// =============================================================
// Orders are complex because they involve TWO tables:
//   1. orders       → the main order record
//   2. order_items  → each item in that order
//
// Creating an order = 1 INSERT into orders + N INSERTs into order_items
// Getting an order  = JOIN orders with order_items
//
// Endpoints:
//   GET    /api/orders           → All orders (admin/kitchen)
//   GET    /api/orders/:id       → Single order with items
//   POST   /api/orders           → Create new order (waiter)
//   PATCH  /api/orders/:id/status → Change status (kitchen/waiter)
//   DELETE /api/orders/:id       → Delete order (admin)
//   GET    /api/orders/stats     → Sales statistics (admin)
// =============================================================

const pool = require('../config/db');

// =============================================================
// getAllOrders — GET /api/orders
// =============================================================
// Optional query: ?status=pending or ?table=2
// =============================================================
const getAllOrders = async (req, res) => {
  try {
    const { status, table_id } = req.query;

    // Step 1: fetch orders with item_count (for summary)
    let sql = `
      SELECT 
        o.*,
        COUNT(oi.id) AS item_count
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
    `;

    const conditions = [];
    const params = [];

    if (status) {
      conditions.push('o.status = ?');
      params.push(status);
    }
    if (table_id) {
      conditions.push('o.table_id = ?');
      params.push(table_id);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    sql += ' GROUP BY o.id ORDER BY o.created_at DESC';

    const [orders] = await pool.execute(sql, params);

    if (orders.length === 0) {
      return res.status(200).json({ success: true, count: 0, data: [] });
    }

    // Step 2: fetch ALL order_items for these orders in ONE query
    const orderIds = orders.map(o => o.id);
    const placeholders = orderIds.map(() => '?').join(',');
    const [allItems] = await pool.execute(
      `SELECT * FROM order_items WHERE order_id IN (${placeholders}) ORDER BY id ASC`,
      orderIds
    );

    // Step 3: attach items array to each order
    const itemsByOrder = {};
    allItems.forEach(item => {
      if (!itemsByOrder[item.order_id]) itemsByOrder[item.order_id] = [];
      itemsByOrder[item.order_id].push(item);
    });

    const ordersWithItems = orders.map(order => ({
      ...order,
      items: itemsByOrder[order.id] || [],
    }));

    res.status(200).json({
      success: true,
      count: ordersWithItems.length,
      data: ordersWithItems,
    });

  } catch (error) {
    console.error('getAllOrders error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// =============================================================
// getOrder — GET /api/orders/:id
// =============================================================
// Returns a single order WITH all its items (nested)
// =============================================================
const getOrder = async (req, res) => {
  try {
    const { id } = req.params;

    // Get the main order record
    const [orderRows] = await pool.execute(
      'SELECT * FROM orders WHERE id = ?', [id]
    );

    if (orderRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const order = orderRows[0];

    // Get all items for this order (separate query)
    const [itemRows] = await pool.execute(
      'SELECT * FROM order_items WHERE order_id = ?', [id]
    );

    // Combine: attach items array to the order object
    order.items = itemRows;

    res.status(200).json({ success: true, data: order });

  } catch (error) {
    console.error('getOrder error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// =============================================================
// createOrder — POST /api/orders
// =============================================================
// Expected body:
// {
//   table_id: 2,
//   table_name: "Table 2",
//   items: [
//     { menu_item_id: 7, name: "Burger", price: 13.99, quantity: 2, notes: "" }
//   ]
// }
// =============================================================
const createOrder = async (req, res) => {
  // Get a single connection for this transaction
  // A "transaction" = multiple SQL statements that all succeed or all fail together
  const connection = await pool.getConnection();

  try {
    const { table_id, table_name, items } = req.body;

    // Validate required data
    if (!table_id || !items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'table_id and items are required',
      });
    }

    // ── START TRANSACTION ─────────────────────────────────
    // Either ALL of these queries succeed, or NONE of them do
    // This prevents half-created orders (e.g., order created but no items)
    await connection.beginTransaction();

    // Calculate total from items
    const total = items.reduce(
      (sum, item) => sum + parseFloat(item.price) * parseInt(item.quantity),
      0
    );

    // The waiter's name comes from the JWT token (set by protect middleware)
    const waiter_name = req.user?.name || 'Unknown';

    // ── INSERT THE ORDER ──────────────────────────────────
    const [orderResult] = await connection.execute(
      `INSERT INTO orders (table_id, table_name, waiter_name, status, total)
       VALUES (?, ?, ?, 'pending', ?)`,
      [table_id, table_name, waiter_name, total.toFixed(2)]
    );

    const orderId = orderResult.insertId; // The new order's ID

    // ── INSERT ALL ORDER ITEMS ────────────────────────────
    // We loop through each item and insert it
    for (const item of items) {
      await connection.execute(
        `INSERT INTO order_items (order_id, menu_item_id, name, price, quantity, notes)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          item.menu_item_id,
          item.name,
          parseFloat(item.price),
          parseInt(item.quantity),
          item.notes || '',
        ]
      );
    }

    // ── MARK TABLE AS OCCUPIED ────────────────────────────
    await connection.execute(
      "UPDATE tables_layout SET status = 'occupied' WHERE id = ?",
      [table_id]
    );

    // ── COMMIT THE TRANSACTION ────────────────────────────
    // Everything succeeded — save all the changes permanently
    await connection.commit();

    // Fetch the complete order to return it
    const [newOrder] = await connection.execute(
      'SELECT * FROM orders WHERE id = ?', [orderId]
    );
    const [newItems] = await connection.execute(
      'SELECT * FROM order_items WHERE order_id = ?', [orderId]
    );

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: { ...newOrder[0], items: newItems },
    });

  } catch (error) {
    // ── ROLLBACK ON ERROR ─────────────────────────────────
    // Something went wrong — undo ALL changes made in this transaction
    await connection.rollback();
    console.error('createOrder error:', error);
    res.status(500).json({ success: false, message: 'Server error creating order' });

  } finally {
    // Always release the connection back to the pool
    connection.release();
  }
};

// =============================================================
// updateOrderStatus — PATCH /api/orders/:id/status
// =============================================================
// Changes order status: pending → preparing → ready → completed
// =============================================================
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'preparing', 'ready', 'completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const [result] = await pool.execute(
      'UPDATE orders SET status = ? WHERE id = ?',
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // If completed: free the table
    if (status === 'completed') {
      const [orderRows] = await pool.execute(
        'SELECT table_id FROM orders WHERE id = ?', [id]
      );
      if (orderRows.length > 0) {
        await pool.execute(
          "UPDATE tables_layout SET status = 'free' WHERE id = ?",
          [orderRows[0].table_id]
        );
      }
    }

    const [updated] = await pool.execute(
      'SELECT * FROM orders WHERE id = ?', [id]
    );

    res.status(200).json({ success: true, data: updated[0] });

  } catch (error) {
    console.error('updateOrderStatus error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// =============================================================
// deleteOrder — DELETE /api/orders/:id
// =============================================================
const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;

    // Get the table_id before deleting (to free the table)
    const [orderRows] = await pool.execute(
      'SELECT table_id FROM orders WHERE id = ?', [id]
    );

    const [result] = await pool.execute(
      'DELETE FROM orders WHERE id = ?', [id]
    );
    // order_items are deleted automatically via ON DELETE CASCADE

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Free the table
    if (orderRows.length > 0) {
      await pool.execute(
        "UPDATE tables_layout SET status = 'free' WHERE id = ?",
        [orderRows[0].table_id]
      );
    }

    res.status(200).json({ success: true, message: 'Order deleted' });

  } catch (error) {
    console.error('deleteOrder error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// =============================================================
// getStats — GET /api/orders/stats
// =============================================================
// Returns summary statistics for the admin reports page
// =============================================================
const getStats = async (req, res) => {
  try {
    // Total revenue
    const [revenue] = await pool.execute(
      'SELECT COALESCE(SUM(total), 0) AS total_revenue FROM orders'
    );
    // COALESCE = return first non-null value (handles empty table)

    // Orders by status
    const [statusCounts] = await pool.execute(
      `SELECT status, COUNT(*) AS count FROM orders GROUP BY status`
    );

    // Most ordered items
    const [topItems] = await pool.execute(
      `SELECT 
        oi.name,
        oi.menu_item_id,
        SUM(oi.quantity) AS total_ordered,
        SUM(oi.quantity * oi.price) AS total_revenue
      FROM order_items oi
      GROUP BY oi.menu_item_id, oi.name
      ORDER BY total_ordered DESC
      LIMIT 7`
    );

    res.status(200).json({
      success: true,
      data: {
        total_revenue: parseFloat(revenue[0].total_revenue),
        status_counts: statusCounts,
        top_items: topItems,
      },
    });

  } catch (error) {
    console.error('getStats error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  getAllOrders,
  getOrder,
  createOrder,
  updateOrderStatus,
  deleteOrder,
  getStats,
};
