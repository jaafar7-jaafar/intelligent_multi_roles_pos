// =============================================================
// config/db.js — MySQL Database Connection Pool
// =============================================================
// This file creates and exports a database "connection pool".
//
// WHAT IS A CONNECTION POOL?
// ─────────────────────────
// Imagine a pool of 10 phone lines.
// When someone calls (a request comes in), they get a free line.
// When they're done, the line goes back to the pool.
//
// Without a pool: you'd open and close a new connection for every
//   single request — very slow and wasteful.
// With a pool: connections are reused, which is much faster.
//
// We export the pool so any file can import and use it.
// =============================================================

// Load environment variables (.env file values)
require('dotenv').config();

// mysql2 = MySQL driver for Node.js
// .promise() = gives us the version that supports async/await
const mysql = require('mysql2/promise');

// =============================================================
// Create the connection pool
// =============================================================
// mysql.createPool() sets up a "bank" of database connections
// ready to be used by API routes.
// =============================================================
const pool = mysql.createPool({
  host:     process.env.DB_HOST || 'localhost',  // MySQL server address
  user:     process.env.DB_USER || 'root',       // MySQL username
  password: process.env.DB_PASSWORD || '',       // MySQL password
  database: process.env.DB_NAME || 'restaurant_pos', // Which database to use

  // Maximum number of connections to keep open at once
  // Think of it as how many simultaneous API requests can run DB queries
  connectionLimit: 10,

  // If no connection is available, wait this many milliseconds before giving up
  waitForConnections: true,
  queueLimit: 0, // 0 = unlimited queue (wait forever for a connection)
});

// =============================================================
// Test the connection on startup
// =============================================================
// We immediately try to get a connection to verify the setup works.
// This helps catch configuration errors early.
// =============================================================
pool.getConnection()
  .then((connection) => {
    console.log('✅ MySQL connected successfully!');
    connection.release(); // Give the connection back to the pool
  })
  .catch((error) => {
    console.error('❌ MySQL connection failed:', error.message);
    console.error('👉 Check your .env file DB settings');
  });

// Export the pool so other files can use it
// Usage in other files: const pool = require('./config/db')
//                       const [rows] = await pool.execute('SELECT ...')
module.exports = pool;
