// =============================================================
// routes/authRoutes.js — Authentication Routes
// =============================================================
// A "router" in Express is like a mini-app that handles
// a specific group of URLs.
//
// This router handles everything under /api/auth/
//
// Express Router Flow:
//   Request → server.js → app.use('/api/auth', authRoutes)
//          → authRoutes.js → finds matching route → controller
//
// HOW TO READ A ROUTE:
//   router.METHOD('/path', middleware1, middleware2, controllerFunction)
//   router.get('/me', protect, getMe)
//          ↑ HTTP    ↑ URL     ↑ middleware  ↑ handler function
// =============================================================

// Express Router = a mini Express app just for routes
const express = require('express');
const router  = express.Router();

// Import controller functions (the actual logic)
const { login, getMe } = require('../controllers/authController');

// Import middleware (runs before the controller)
const { protect } = require('../middleware/auth');

// =============================================================
// ROUTE DEFINITIONS
// =============================================================

// POST /api/auth/login
// ─────────────────────
// Public route — no authentication needed to log in
// Body: { email: "...", password: "..." }
// Returns: { success, token, user }
router.post('/login', login);

// GET /api/auth/me
// ─────────────────
// Protected route — must be logged in
// protect middleware runs first, then getMe
// Returns: { success, user }
router.get('/me', protect, getMe);

// Export the router so server.js can use it
module.exports = router;
