// ============================================================
// MenuItemCard.js - Card for displaying a single menu item
// ============================================================
// Used in both:
//   1. The waiter's "Create Order" page (with add-to-cart button)
//   2. The public digital menu (view-only)
//
// Props:
//   item         = the menu item object
//   onAdd        = function called when "Add" button is clicked (optional)
//   showControls = boolean, show add button (default: true)
// ============================================================

import React from 'react';
import Badge from '../ui/Badge';

function MenuItemCard({ item, onAdd, showControls = true }) {
  return (
    <div className={`bg-white rounded-2xl shadow-sm border overflow-hidden transition-all duration-200 hover:shadow-md ${
      !item.available ? 'opacity-60' : ''
    }`}>
      
      {/* Item Image */}
      <div className="relative h-40 bg-gray-100 overflow-hidden">
        {item.image ? (
          <img
            src={item.image}
            alt={item.name}
            // object-cover = fill the space without distorting (like CSS background-size: cover)
            className="w-full h-full object-cover"
            // If image fails to load, show a fallback emoji
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
        ) : null}
        {/* Fallback when no image or image fails */}
        <div
          className="w-full h-full flex items-center justify-center text-5xl"
          style={{ display: item.image ? 'none' : 'flex' }}
        >
          🍽️
        </div>

        {/* Availability badge - positioned in top-right corner of image */}
        <div className="absolute top-2 right-2">
          <Badge
            status={item.available ? 'available' : 'unavailable'}
            label={item.available ? 'Available' : 'Unavailable'}
          />
        </div>
      </div>

      {/* Item Details */}
      <div className="p-4">
        <h3 className="font-semibold text-gray-800 mb-1 truncate">{item.name}</h3>
        {item.description && (
          <p className="text-xs text-gray-500 mb-3 line-clamp-2">{item.description}</p>
        )}

        <div className="flex items-center justify-between">
          {/* Price */}
          <span className="text-lg font-bold text-violet-600">
            ${item.price.toFixed(2)}
          </span>

          {/* Add to cart button - only shown if showControls=true and item is available */}
          {showControls && item.available && onAdd && (
            <button
              onClick={() => onAdd(item)}
              className="w-9 h-9 rounded-xl bg-violet-600 text-white flex items-center justify-center hover:bg-violet-700 active:scale-90 transition-all text-xl font-bold"
            >
              +
            </button>
          )}

          {/* "Not Available" label when item is unavailable */}
          {showControls && !item.available && (
            <span className="text-xs text-gray-400 font-medium">Not available</span>
          )}
        </div>
      </div>
    </div>
  );
}

export default MenuItemCard;
