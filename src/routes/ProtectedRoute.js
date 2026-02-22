// ============================================================
// ProtectedRoute.js - Route Guard
// ============================================================
// A "Protected Route" is like a security guard at a door.
// Before allowing a user to see a page, it checks:
//   1. Is the user logged in?
//   2. Does the user have the correct ROLE?
//
// If the check fails, it REDIRECTS the user elsewhere.
// This prevents people from manually typing /admin in the URL.
// ============================================================

import React from 'react';
// Navigate = programmatically redirect to another route
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// ============================================================
// ProtectedRoute Component
// ============================================================
// Props:
//   children  = the page component to show if authorized
//   roles     = array of allowed roles, e.g. ['admin', 'waiter']
//              if empty/not provided, just checks if logged in
// ============================================================
function ProtectedRoute({ children, roles }) {
  // Get the current logged-in user from AuthContext
  const { user } = useAuth();

  // ── CHECK 1: Not logged in ─────────────────────────────
  // If there's no user, send them to the login page
  if (!user) {
    // <Navigate> is like a programmatic redirect
    // replace={true} means it replaces the current history entry
    // (so clicking "back" won't bring you back to the protected page)
    return <Navigate to="/login" replace />;
  }

  // ── CHECK 2: Wrong role ────────────────────────────────
  // If roles array is provided AND user's role is NOT in the list
  if (roles && roles.length > 0 && !roles.includes(user.role)) {
    // Redirect to their correct dashboard based on their actual role
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
    if (user.role === 'waiter') return <Navigate to="/waiter" replace />;
    if (user.role === 'kitchen') return <Navigate to="/kitchen" replace />;
    // Fallback: just go to login
    return <Navigate to="/login" replace />;
  }

  // ── All checks passed: show the page ──────────────────
  return children;
}

export default ProtectedRoute;
