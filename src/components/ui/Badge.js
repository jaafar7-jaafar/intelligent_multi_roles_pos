// ============================================================
// Badge.js - Status Badge Component
// ============================================================
// A small colored label/pill used to show status like:
//   "pending", "preparing", "ready", "completed"
//
// The color automatically changes based on the status value.
// ============================================================

import React from 'react';

// Map each status to Tailwind color classes
// This object acts as a lookup table: status → CSS classes
const STATUS_STYLES = {
  pending:   'bg-yellow-100 text-yellow-700 border border-yellow-200',
  preparing: 'bg-blue-100 text-blue-700 border border-blue-200',
  ready:     'bg-green-100 text-green-700 border border-green-200',
  completed: 'bg-gray-100 text-gray-600 border border-gray-200',
  free:      'bg-green-100 text-green-700 border border-green-200',
  occupied:  'bg-red-100 text-red-700 border border-red-200',
  available: 'bg-green-100 text-green-700 border border-green-200',
  unavailable: 'bg-gray-100 text-gray-500 border border-gray-200',
};

// Map status to emoji icon
const STATUS_ICONS = {
  pending:   '⏳',
  preparing: '👨‍🍳',
  ready:     '✅',
  completed: '🎉',
  free:      '🟢',
  occupied:  '🔴',
};

function Badge({ status, label }) {
  // Look up the CSS for this status, fallback to a neutral gray
  const style = STATUS_STYLES[status] || 'bg-gray-100 text-gray-600';
  // Display either the custom label or the status string itself
  const displayLabel = label || status;
  const icon = STATUS_ICONS[status];

  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${style}`}>
      {icon && <span>{icon}</span>}
      {displayLabel}
    </span>
  );
}

export default Badge;
