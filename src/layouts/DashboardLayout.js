// ============================================================
// DashboardLayout.js - Main Layout for Logged-in Users
// ============================================================
// A "Layout" component wraps pages and provides:
//   - Sidebar navigation (on desktop)
//   - Bottom navigation (on mobile)
//   - Top header bar
//   - The main content area where pages render
//
// Think of it like a picture frame - the frame stays the same,
// only the picture (page content) changes.
// ============================================================

import React, { useState } from 'react';
// useNavigate = hook to programmatically go to a different page
// useLocation = hook to know which page you're currently on
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// ── NAVIGATION CONFIG ────────────────────────────────────
// Each role has different navigation links
// This object maps role → array of nav items
const NAV_ITEMS = {
  admin: [
    { path: '/admin', label: 'Dashboard', icon: '📊' },
    { path: '/admin/menu', label: 'Menu', icon: '🍽️' },
    { path: '/admin/users', label: 'Users', icon: '👥' },
    { path: '/admin/reports', label: 'Reports', icon: '📈' },
  ],
  waiter: [
    { path: '/waiter', label: 'Tables', icon: '🪑' },
    { path: '/waiter/order', label: 'New Order', icon: '➕' },
  ],
  kitchen: [
    { path: '/kitchen', label: 'Kitchen', icon: '👨‍🍳' },
  ],
};

// ── ROLE COLOR MAPPING ───────────────────────────────────
// Each role gets a different accent color for their sidebar
const ROLE_COLORS = {
  admin: 'from-violet-600 to-violet-800',
  waiter: 'from-blue-600 to-blue-800',
  kitchen: 'from-orange-600 to-orange-800',
};

const ROLE_BADGES = {
  admin: 'bg-violet-200 text-violet-800',
  waiter: 'bg-blue-200 text-blue-800',
  kitchen: 'bg-orange-200 text-orange-800',
};

function DashboardLayout({ children }) {
  const { user, logout } = useAuth(); // Get logged-in user + logout function
  const navigate = useNavigate();     // Function to navigate to a route
  const location = useLocation();     // Object with the current URL path
  
  // Controls whether the mobile sidebar drawer is open
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Get the nav items for this user's role
  const navItems = NAV_ITEMS[user?.role] || [];
  const gradientClass = ROLE_COLORS[user?.role] || 'from-gray-600 to-gray-800';

  // Handle logout: call logout() then redirect to /login
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // ── SIDEBAR CONTENT ──────────────────────────────────
  // This is separated into its own variable so we can reuse it
  // in both the desktop sidebar AND the mobile drawer
  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Restaurant Logo / Brand */}
      <div className={`bg-gradient-to-b ${gradientClass} p-6 text-white`}>
        <div className="flex items-center gap-3">
          <span className="text-3xl">🍴</span>
          <div>
            <h1 className="font-bold text-lg leading-tight">RestoPOS</h1>
            <p className="text-xs opacity-75">Management System</p>
          </div>
        </div>
      </div>

      {/* User Info Card */}
      <div className="px-4 py-3 border-b border-gray-100">
        <div className="flex items-center gap-3">
          {/* Avatar circle with first letter of name */}
          <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-600">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            {/* truncate = cut off text with ... if too long */}
            <p className="font-semibold text-gray-800 text-sm truncate">{user?.name}</p>
            {/* Role badge */}
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ROLE_BADGES[user?.role]}`}>
              {user?.role?.toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          // Check if this link is the currently active page
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => {
                navigate(item.path);
                setSidebarOpen(false); // Close mobile sidebar when navigating
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 ${
                isActive
                  ? 'bg-violet-50 text-violet-700 font-semibold shadow-sm' // Active style
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'    // Inactive style
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="text-sm">{item.label}</span>
              {/* Show a left border indicator for active item */}
              {isActive && (
                <div className="ml-auto w-1.5 h-5 bg-violet-500 rounded-full" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Logout Button at the bottom */}
      <div className="p-4 border-t border-gray-100">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition-colors"
        >
          <span className="text-xl">🚪</span>
          <span className="text-sm font-medium">Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">

      {/* ── DESKTOP SIDEBAR (hidden on mobile) ───────────────
          lg:flex = only show this on large screens (1024px+)
          w-64 = 256px wide sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-white shadow-lg border-r border-gray-100 flex-shrink-0">
        <SidebarContent />
      </aside>

      {/* ── MOBILE SIDEBAR DRAWER (hidden on desktop) ─────────
          This slides in from the left when sidebarOpen=true */}
      {sidebarOpen && (
        <>
          {/* Dark overlay behind the sidebar */}
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)} // Click overlay to close
          />
          {/* The actual sidebar panel */}
          <aside className="fixed left-0 top-0 bottom-0 w-72 bg-white shadow-xl z-50 lg:hidden overflow-y-auto">
            <SidebarContent />
          </aside>
        </>
      )}

      {/* ── MAIN CONTENT AREA ─────────────────────────────── */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Top Header Bar */}
        <header className="bg-white border-b border-gray-100 px-4 py-3 flex items-center gap-4 shadow-sm flex-shrink-0">
          {/* Hamburger menu button - only visible on mobile */}
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 text-gray-600"
            onClick={() => setSidebarOpen(true)}
          >
            {/* Three horizontal lines = hamburger icon */}
            <div className="space-y-1">
              <div className="w-5 h-0.5 bg-current" />
              <div className="w-5 h-0.5 bg-current" />
              <div className="w-5 h-0.5 bg-current" />
            </div>
          </button>

          {/* Page title area - shows current route */}
          <div className="flex-1">
            <h2 className="font-semibold text-gray-800">
              {/* Find the label for the current page */}
              {navItems.find((n) => n.path === location.pathname)?.label || 'Dashboard'}
            </h2>
          </div>

          {/* Right side: time display */}
          <div className="text-sm text-gray-500 hidden sm:block">
            {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
          </div>
        </header>

        {/* Page content - this is where child pages render */}
        {/* overflow-y-auto = allow vertical scrolling within this area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 lg:pb-6">
          {children}
        </main>

        {/* ── MOBILE BOTTOM NAVIGATION ───────────────────────
            Only visible on mobile (hidden on large screens)
            Stays fixed at the bottom like a mobile app tab bar */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-30">
          <div className="flex">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={`flex-1 flex flex-col items-center py-3 gap-1 transition-colors ${
                    isActive ? 'text-violet-600' : 'text-gray-500'
                  }`}
                >
                  <span className="text-xl">{item.icon}</span>
                  <span className="text-xs font-medium">{item.label}</span>
                  {/* Dot indicator for active tab */}
                  {isActive && <div className="w-1 h-1 rounded-full bg-violet-600" />}
                </button>
              );
            })}
          </div>
        </nav>

      </div>
    </div>
  );
}

export default DashboardLayout;
