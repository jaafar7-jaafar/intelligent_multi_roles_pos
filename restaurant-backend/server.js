// =============================================================
// server.js — Main Entry Point of the Backend
// =============================================================
// This is the HEART of our Node.js backend.
// It does 3 things:
//   1. Sets up Express (our web framework)
//   2. Registers all "middleware" (functions that process requests)
//   3. Connects all "routes" (URL patterns) to their handlers
//   4. Starts listening for incoming requests
//
// WHAT IS NODE.JS?
// ─────────────────────────────────────────────────────────────
// Node.js lets you run JavaScript on the SERVER (not just browser).
// It's built on Chrome's V8 engine and is great for APIs because
// it handles many requests simultaneously without blocking.
//
// WHAT IS EXPRESS?
// ─────────────────────────────────────────────────────────────
// Express is a lightweight framework for Node.js.
// Without Express, you'd handle every HTTP request manually.
// With Express, you just define routes and Express does the rest.
//
// HOW A REQUEST WORKS:
// ─────────────────────────────────────────────────────────────
//   Browser/Frontend
//       │
//       ▼  HTTP Request (GET /api/menu)
//   server.js (this file)
//       │
//       ▼  app.use('/api/menu', menuRoutes)
//   routes/menuRoutes.js
//       │
//       ▼  router.get('/', getAllMenuItems)
//   controllers/menuController.js
//       │
//       ▼  pool.execute('SELECT * FROM menu_items')
//   MySQL Database
//       │
//       ▼  returns rows
//   res.json({ success: true, data: rows })
//       │
//       ▼  HTTP Response
//   Browser/Frontend (receives JSON)
// =============================================================

// =============================================================
// IMPORTS
// =============================================================
// require() = Node.js's way of importing modules
// Like "import" in modern JavaScript, but older syntax

// dotenv loads variables from .env file into process.env
// MUST be first so all other files can access process.env
require('dotenv').config();

// Express - our web framework
const express = require('express');

// cors = Cross-Origin Resource Sharing
// Browsers block requests from one website to another by default.
// CORS tells the browser: "It's okay, we allow requests from localhost:3000"
// Without this: the React frontend can't talk to this backend!
const cors = require('cors');

// Import our route files (each handles a group of related endpoints)
const authRoutes     = require('./routes/authRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const menuRoutes     = require('./routes/menuRoutes');
const tableRoutes    = require('./routes/tableRoutes');
const orderRoutes    = require('./routes/orderRoutes');
const userRoutes     = require('./routes/userRoutes');

// Import the database connection (this also tests the connection on startup)
require('./config/db');

// =============================================================
// CREATE THE EXPRESS APP
// =============================================================
// express() creates a new Express application
// Think of "app" as the application object — everything goes through it
const app = express();

// =============================================================
// MIDDLEWARE SETUP
// =============================================================
// app.use() registers middleware — functions that run on EVERY request
// Middleware runs in order (top to bottom)

// ── CORS MIDDLEWARE ──────────────────────────────────────────
// Allows our React frontend (localhost:3000) to call this API (localhost:5000)
// Without this: you'd get "Cross-Origin Request Blocked" in the browser console
app.use(cors({
  // Which frontend URLs are allowed to call our API
  origin: true, 

  // Which HTTP methods are allowed
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],

  // Allow the Authorization header (needed for JWT tokens)
  allowedHeaders: ['Content-Type', 'Authorization'],

  // Allow cookies (not needed now but good practice)
  credentials: true,
}));

// ── JSON MIDDLEWARE ───────────────────────────────────────────
// Tells Express to automatically parse JSON from request bodies
// Without this: req.body would be undefined
// With this: when frontend sends { email: "...", password: "..." }
//            we can access it as req.body.email
app.use(express.json());

// ── URL ENCODED MIDDLEWARE ────────────────────────────────────
// Parses form data (not needed for our API but good practice)
app.use(express.urlencoded({ extended: true }));

// ── REQUEST LOGGER (simple) ───────────────────────────────────
// Logs every incoming request to the console
// This helps you debug — you can see what requests are coming in
app.use((req, res, next) => {
  // new Date().toISOString() = "2024-01-15T10:30:00.000Z"
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next(); // Don't forget to call next() or the request gets stuck here!
});

// =============================================================
// ROUTES
// =============================================================
// app.use('/api/auth', authRoutes) means:
//   Any request starting with /api/auth goes to authRoutes
//
// Inside authRoutes, a route like router.post('/login', ...)
// becomes the full path: /api/auth/login
//
// The /api prefix is a convention — it clearly separates
// API endpoints from any HTML pages we might serve

app.use('/api/auth',       authRoutes);      // /api/auth/login, /api/auth/me
app.use('/api/categories', categoryRoutes);  // /api/categories, /api/categories/:id
app.use('/api/menu',       menuRoutes);      // /api/menu, /api/menu/:id
app.use('/api/tables',     tableRoutes);     // /api/tables, /api/tables/:id/status
app.use('/api/orders',     orderRoutes);     // /api/orders, /api/orders/:id/status
app.use('/api/users',      userRoutes);      // /api/users, /api/users/:id

// =============================================================
// API HEALTH CHECK ROUTE
// =============================================================
// Visit http://localhost:5000/api/health to verify the server is running
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: '🚀 RestoPOS API is running!',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

// =============================================================
// 404 HANDLER
// =============================================================
// This catches any request that didn't match any route above
// It MUST be placed AFTER all route definitions
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.path}`,
    hint: 'Check the URL and make sure you are using the correct HTTP method',
  });
});

// =============================================================
// GLOBAL ERROR HANDLER
// =============================================================
// Express error handlers have 4 parameters: (err, req, res, next)
// Express knows this is an error handler because of the 4 params
// Any uncaught error in controllers gets forwarded here
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    // Only show error details in development (not production)
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// =============================================================
// START THE SERVER
// =============================================================
// process.env.PORT = the port number from .env file
// || 5000 = fallback if not set
const PORT = process.env.PORT || 5000;

// app.listen() starts the HTTP server
// It keeps running and listening for requests until you stop it
app.listen(PORT, () => {
  // This callback runs once when the server starts successfully
  console.log('\n🚀 ================================');
  console.log(`   RestoPOS Backend Server`);
  console.log('   ================================');
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`🌐 API URL: http://localhost:${PORT}/api`);
  console.log(`🔍 Health: http://localhost:${PORT}/api/health`);
  console.log('📋 Available endpoints:');
  console.log('   POST   /api/auth/login');
  console.log('   GET    /api/menu');
  console.log('   GET    /api/categories');
  console.log('   GET    /api/tables');
  console.log('   GET    /api/orders');
  console.log('   POST   /api/orders');
  console.log('   PATCH  /api/orders/:id/status');
  console.log('🚀 ================================\n');
});

// Export for testing purposes (not needed for running)
module.exports = app;
