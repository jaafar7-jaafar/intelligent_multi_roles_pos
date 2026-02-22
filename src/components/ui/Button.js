// ============================================================
// Button.js - Reusable Button Component
// ============================================================
// Instead of writing the same Tailwind classes for buttons
// everywhere, we create ONE button component with variants.
//
// Variants:
//   primary   = solid colored button (main action)
//   secondary = outlined button (secondary action)
//   danger    = red button (delete/cancel actions)
//   ghost     = transparent button (subtle actions)
//
// Sizes: sm, md, lg
// ============================================================

import React from 'react';

// CSS classes for each variant
const VARIANTS = {
  primary:   'bg-violet-600 hover:bg-violet-700 text-white shadow-sm',
  secondary: 'bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 shadow-sm',
  danger:    'bg-red-600 hover:bg-red-700 text-white shadow-sm',
  success:   'bg-green-600 hover:bg-green-700 text-white shadow-sm',
  ghost:     'bg-transparent hover:bg-gray-100 text-gray-600',
  orange:    'bg-orange-500 hover:bg-orange-600 text-white shadow-sm',
};

// CSS classes for each size
const SIZES = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-3 text-base',
};

function Button({
  children,        // Button label/content
  variant = 'primary',
  size = 'md',
  onClick,
  disabled = false,
  fullWidth = false,
  type = 'button',
  className = '',  // Extra classes can be passed in
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`
        ${VARIANTS[variant] || VARIANTS.primary}
        ${SIZES[size] || SIZES.md}
        ${fullWidth ? 'w-full' : ''}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        rounded-xl font-medium transition-all duration-200 
        inline-flex items-center justify-center gap-2
        active:scale-95
        ${className}
      `}
    >
      {children}
    </button>
  );
}

export default Button;
