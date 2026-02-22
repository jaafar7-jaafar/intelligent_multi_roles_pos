// =============================================================
// middleware/auth.js — JWT Authentication Middleware
// =============================================================
// WHAT IS MIDDLEWARE?
// ─────────────────────────────────────────────────────────────
// Middleware is a function that runs BETWEEN the request coming
// in and the route handler running.
//
// Think of it like a security checkpoint at an airport:
//   Request → [Middleware Check] → Route Handler → Response
//
// If the check passes: the request continues to the route
// If it fails: we stop here and send back a 401 error
//
// WHAT IS JWT?
// ─────────────────────────────────────────────────────────────
// JWT = JSON Web Token
// It's like a wristband at an event:
//   - When you log in, the server gives you a "wristband" (token)
//   - Every request, you show the wristband
//   - The server checks it's real (not fake) without asking the DB
//
// The token is sent in the HTTP header: Authorization: Bearer <token>
//
// The token contains: { id, name, email, role, iat, exp }
// The server can VERIFY it was issued by us (using the secret key)
// =============================================================

const jwt = require('jsonwebtoken');

// =============================================================
// protect() — Middleware: Verify JWT token
// =============================================================
// This runs before any protected route.
// Usage in route file: router.get('/data', protect, controller)
//                                           ↑
//                                    This runs first
// =============================================================
const protect = (req, res, next) => {
  // ── STEP 1: Get the token from the request header ────────
  // The frontend sends: Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5...
  const authHeader = req.headers['authorization'];

  // If no authorization header, reject immediately
  if (!authHeader) {
    return res.status(401).json({
      success: false,
      message: 'No token provided. Please log in.',
    });
  }

  // The header format is: "Bearer <token>"
  // We split by space and take the second part (index 1)
  const token = authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Invalid token format. Use: Bearer <token>',
    });
  }

  // ── STEP 2: Verify the token ─────────────────────────────
  // jwt.verify() checks:
  //   1. Was this token signed with our secret? (not faked)
  //   2. Has the token expired?
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // decoded = the original data we put in the token when logging in
    // Example: { id: 1, name: 'Admin User', role: 'admin', iat: ..., exp: ... }

    // Attach user info to the request object
    // Now any route after this can access req.user
    req.user = decoded;

    // ── STEP 3: Pass control to the next handler ──────────
    // next() = "I'm done, move on to the route handler"
    next();

  } catch (error) {
    // Token is invalid or expired
    return res.status(401).json({
      success: false,
      message: 'Token is invalid or expired. Please log in again.',
    });
  }
};

// =============================================================
// restrictTo() — Middleware: Check user role
// =============================================================
// This WRAPS the protect middleware — use AFTER protect
// Usage: router.delete('/item', protect, restrictTo('admin'), handler)
//
// ...roles = "rest parameter" — collects all arguments into an array
// Example: restrictTo('admin', 'waiter') → roles = ['admin', 'waiter']
// =============================================================
const restrictTo = (...roles) => {
  // Returns a middleware function (a function that returns a function!)
  return (req, res, next) => {
    // At this point, protect() has already run and set req.user
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        // 403 Forbidden = authenticated but not authorized
        success: false,
        message: `Access denied. Required role: ${roles.join(' or ')}`,
      });
    }
    // Role is allowed — continue
    next();
  };
};

// Export both functions so routes can use them
module.exports = { protect, restrictTo };
