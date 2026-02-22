// ============================================================
// StatCard.js - Statistics Display Card
// ============================================================
// A reusable card that displays a single statistic with:
//   - An icon
//   - A title/label
//   - A value
//   - An optional color scheme
//
// Used on the admin dashboard to show things like:
//   Total Sales, Total Orders, Active Tables
// ============================================================

import React from 'react';

// ============================================================
// StatCard Component
// ============================================================
// Props:
//   title      = label text, e.g. "Total Sales"
//   value      = the number/text to display, e.g. "$1,234"
//   icon       = emoji icon, e.g. "💰"
//   color      = Tailwind color classes for the icon background
//   subtitle   = optional smaller text below value
// ============================================================
function StatCard({ title, value, icon, color = 'bg-blue-100 text-blue-600', subtitle }) {
  return (
    // The card container
    // shadow-sm = very light shadow for depth
    // rounded-2xl = very rounded corners
    // transition-all = smooth animation on hover
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          {/* Card title */}
          <p className="text-sm text-gray-500 font-medium mb-1">{title}</p>
          {/* Main value - large bold number */}
          <p className="text-2xl font-bold text-gray-800">{value}</p>
          {/* Optional subtitle */}
          {subtitle && (
            <p className="text-xs text-gray-400 mt-1">{subtitle}</p>
          )}
        </div>
        {/* Icon circle on the right */}
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

export default StatCard;
