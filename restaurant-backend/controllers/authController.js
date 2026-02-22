// =============================================================
// controllers/authController.js — Login & Auth Logic
// =============================================================
// A "controller" contains the actual LOGIC for handling requests.
// Routes just define the URL pattern and call the controller.
//
// Separation of concerns:
//   routes/   → "Which URL maps to what?"
//   controllers/ → "What actually happens?"
//
// This controller handles:
//   POST /api/auth/login  → Verify credentials, return JWT token
//   GET  /api/auth/me     → Return the currently logged-in user
// =============================================================

const bcrypt = require('bcryptjs');      // For checking passwords
const jwt    = require('jsonwebtoken');  // For creating/verifying tokens
const pool   = require('../config/db'); // Database connection pool

// =============================================================
// login() — POST /api/auth/login
// =============================================================
// req = the incoming request (contains req.body with email/password)
// res = the response we send back
// =============================================================
const login = async (req, res) => {
  try {
    // ── STEP 1: Get email and password from the request body ──
    // req.body = the JSON data sent by the frontend
    // We use destructuring to extract the fields
    const { email, password } = req.body;

    // ── STEP 2: Validate that both fields were provided ───────
    if (!email || !password) {
      return res.status(400).json({
        // 400 Bad Request = client sent invalid/incomplete data
        success: false,
        message: 'Please provide email and password',
      });
    }

    // ── STEP 3: Find the user in the database ─────────────────
    // pool.execute() runs a SQL query and returns [rows, fields]
    // We only need rows, so we destructure: const [rows] = ...
    //
    // SQL EXPLANATION:
    //   SELECT * FROM users WHERE email = ?
    //   ? = placeholder replaced safely with the email value
    //   This prevents SQL injection (someone typing SQL code as their email)
    const [rows] = await pool.execute(
      'SELECT * FROM users WHERE email = ? AND active = TRUE',
      [email]
    );

    // rows is an array — if no user found, it's empty
    if (rows.length === 0) {
      return res.status(401).json({
        // 401 Unauthorized = wrong credentials
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Get the first (and only) result
    const user = rows[0];

    // ── STEP 4: Compare the password ──────────────────────────
    // bcrypt.compare() checks: does this plain password match the stored hash?
    // It hashes the input and compares — we NEVER decrypt the stored hash
    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // ── STEP 5: Create a JWT token ────────────────────────────
    // jwt.sign(payload, secret, options)
    //   payload = data to store IN the token (visible to anyone who decodes it)
    //   secret  = our private key used to SIGN the token (proves it's from us)
    //   options = settings like expiry time
    const token = jwt.sign(
      {
        id:    user.id,
        name:  user.name,
        email: user.email,
        role:  user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // ── STEP 6: Send success response ─────────────────────────
    // Don't send the password back — even hashed
    // Use object destructuring to exclude it:
    const { password: _, ...userWithoutPassword } = user;

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,                       // The JWT token (frontend saves this)
      user: userWithoutPassword,   // User data without password
    });

  } catch (error) {
    // Catch any unexpected errors (DB connection issues, etc.)
    console.error('Login error:', error);
    res.status(500).json({
      // 500 Internal Server Error = something broke on our side
      success: false,
      message: 'Server error during login',
    });
  }
};

// =============================================================
// getMe() — GET /api/auth/me
// =============================================================
// Returns the currently logged-in user's data.
// The protect middleware has already verified the token,
// so req.user contains the decoded token data.
// =============================================================
const getMe = async (req, res) => {
  try {
    // req.user was set by the protect() middleware
    // We use the ID from the token to get fresh data from DB
    const [rows] = await pool.execute(
      'SELECT id, name, email, role, active, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      user: rows[0],
    });

  } catch (error) {
    console.error('getMe error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Export functions so the router can use them
module.exports = { login, getMe };
