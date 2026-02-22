// ============================================================
// PublicMenu.js - Public Digital Menu Page
// ============================================================
// This page is accessible WITHOUT login.
// Customers can view the restaurant menu on their phones.
//
// Features:
//   - Restaurant branding hero section
//   - Category tabs
//   - Items grid with images and prices
//   - "Unavailable" items are grayed out
//   - Fully responsive (mobile-first design)
//
// Route: /menu
// ============================================================

import React, { useState } from 'react';
import { useGlobal } from '../../context/GlobalContext';
import MenuItemCard from '../../components/cards/MenuItemCard';

function PublicMenu() {
  const { menuItems, categories } = useGlobal();

  // Track which category is selected (null = show all)
  const [activeCategory, setActiveCategory] = useState(null);

  // ── FILTER ITEMS BY SELECTED CATEGORY ───────────────────
  const filteredItems = activeCategory === null
    ? menuItems
    : menuItems.filter((item) => item.categoryId === activeCategory);

  // Count available items per category (for badges)
  const getCategoryCount = (categoryId) => {
    return menuItems.filter(
      (item) => item.categoryId === categoryId && item.available
    ).length;
  };

  return (
    <div className="space-y-8">

      {/* ── HERO SECTION ──────────────────────────────────── */}
      <div className="bg-gradient-to-r from-violet-600 to-blue-600 rounded-3xl p-8 text-white text-center">
        <div className="text-6xl mb-4">🍴</div>
        <h1 className="text-3xl font-bold mb-2">Our Menu</h1>
        <p className="text-violet-100 text-lg">
          Fresh ingredients, exceptional taste
        </p>
        {/* Open status */}
        <div className="inline-flex items-center gap-2 bg-white bg-opacity-20 px-4 py-2 rounded-full mt-4">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          <span className="text-sm font-medium">Kitchen Open Now</span>
        </div>
      </div>

      {/* ── CATEGORY TABS ──────────────────────────────────── */}
      {/* Horizontal scrolling on mobile */}
      <div className="flex gap-3 overflow-x-auto pb-2">
        
        {/* "All" button */}
        <button
          onClick={() => setActiveCategory(null)}
          className={`flex-shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-2xl font-medium text-sm transition-all ${
            activeCategory === null
              ? 'bg-violet-600 text-white shadow-md'
              : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
          }`}
        >
          🍽️ All Items
          <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${
            activeCategory === null ? 'bg-white bg-opacity-20 text-white' : 'bg-gray-100 text-gray-600'
          }`}>
            {menuItems.filter(m => m.available).length}
          </span>
        </button>

        {/* Category buttons */}
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`flex-shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-2xl font-medium text-sm transition-all ${
              activeCategory === cat.id
                ? 'bg-violet-600 text-white shadow-md'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            <span>{cat.icon}</span>
            {cat.name}
            {/* Item count badge */}
            <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${
              activeCategory === cat.id
                ? 'bg-white bg-opacity-20 text-white'
                : 'bg-gray-100 text-gray-600'
            }`}>
              {getCategoryCount(cat.id)}
            </span>
          </button>
        ))}
      </div>

      {/* ── CATEGORY TITLE ─────────────────────────────────── */}
      {activeCategory && (
        <div className="flex items-center gap-3">
          <span className="text-3xl">
            {categories.find(c => c.id === activeCategory)?.icon}
          </span>
          <h2 className="text-xl font-bold text-gray-800">
            {categories.find(c => c.id === activeCategory)?.name}
          </h2>
        </div>
      )}

      {/* ── MENU ITEMS GRID ────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredItems.map((item) => (
          <MenuItemCard
            key={item.id}
            item={item}
            showControls={false} // No "add to cart" on public menu
          />
        ))}
      </div>

      {/* Empty state */}
      {filteredItems.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <div className="text-5xl mb-3">🔍</div>
          <p>No items in this category</p>
        </div>
      )}

      {/* ── ALLERGEN NOTICE ─────────────────────────────────── */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-800">
        <strong>⚠️ Allergen Information:</strong> Please inform your server of any food allergies or dietary requirements before ordering. Items marked as unavailable are temporarily out of stock.
      </div>
    </div>
  );
}

export default PublicMenu;
