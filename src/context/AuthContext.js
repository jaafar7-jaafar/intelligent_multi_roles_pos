// =============================================================
// frontend-integration/AuthContext.js
// =============================================================
// REPLACE your existing src/context/AuthContext.js with this file.
//
// DIFFERENCE FROM ORIGINAL:
//   Before: validated against local users.json
//   Now:    calls POST /api/auth/login on the backend
//           stores the JWT token in localStorage alongside user data
//
// The TOKEN is what proves identity to the backend.
// Every API call includes it in the Authorization header.
// =============================================================

import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../services/api'; // Import our API service

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Initialize state from localStorage (so refresh keeps you logged in)
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('pos_user');
    return saved ? JSON.parse(saved) : null;
  });

  // ── LOGIN ──────────────────────────────────────────────
  // Now calls the real backend instead of checking a JSON file
  const login = async (email, password) => {
    try {
      // Call POST /api/auth/login
      // Returns: { success: true, token: "...", user: {...} }
      const response = await api.auth.login(email, password);

      if (response.success) {
        // Combine user data + token into one object for storage
        const userData = {
          ...response.user,
          token: response.token, // The JWT token — needed for future requests
        };

        setUser(userData);
        // Save to localStorage so page refresh keeps user logged in
        localStorage.setItem('pos_user', JSON.stringify(userData));

        return { success: true };
      }

      return { success: false, error: 'Login failed' };

    } catch (error) {
      // error.message = the message from the backend (e.g., "Invalid credentials")
      return { success: false, error: error.message };
    }
  };

  // ── LOGOUT ─────────────────────────────────────────────
  const logout = () => {
    setUser(null);
    localStorage.removeItem('pos_user');
    // Note: With JWT, we don't need to call the backend on logout
    // The token simply won't be sent anymore
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
