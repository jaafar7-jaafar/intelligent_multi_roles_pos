// ============================================================
// PublicLayout.js - Layout for the Public Digital Menu
// ============================================================
// This is a simpler layout for pages that don't require login.
// It shows:
//   - A header with restaurant branding
//   - The page content
//   - A footer
//
// No sidebar, no authentication required.
// ============================================================

import React from 'react';

function PublicLayout({ children }) {
  return (
    // min-h-screen = the page is at least as tall as the screen
    // flex flex-col = stack children vertically
    <div className="min-h-screen bg-gray-50 flex flex-col">

      {/* ── HEADER ──────────────────────────────────────── */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          {/* Logo / Brand */}
          <div className="flex items-center gap-3">
            <span className="text-3xl">🍴</span>
            <div>
              <h1 className="text-xl font-bold text-gray-800">RestoPOS</h1>
              <p className="text-xs text-gray-500">Digital Menu</p>
            </div>
          </div>

          {/* Opening Hours Badge */}
          <div className="hidden sm:flex items-center gap-2 bg-green-50 text-green-700 px-3 py-1.5 rounded-full">
            {/* Pulsing green dot indicating "open now" */}
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-sm font-medium">Open Now • 11AM - 11PM</span>
          </div>
        </div>
      </header>

      {/* ── MAIN CONTENT ─────────────────────────────────
          flex-1 = take up all available vertical space */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6">
        {children}
      </main>

      {/* ── FOOTER ──────────────────────────────────────── */}
      <footer className="bg-white border-t border-gray-100 mt-8">
        <div className="max-w-6xl mx-auto px-4 py-6 text-center">
          <p className="text-gray-500 text-sm">
            🍴 RestoPOS Restaurant &nbsp;|&nbsp; 
            📞 +1 (555) 123-4567 &nbsp;|&nbsp; 
            📍 123 Main Street, City
          </p>
          <p className="text-gray-400 text-xs mt-2">
            © 2024 RestoPOS. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default PublicLayout;
