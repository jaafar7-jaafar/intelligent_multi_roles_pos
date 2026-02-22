// ============================================================
// CreateOrder.js - Waiter's Order Creation Page
// ============================================================
// This is where waiters build customer orders.
//
// Features:
//   - Filter menu by category
//   - Search menu items
//   - Add items to cart
//   - Adjust quantities
//   - Add special notes per item
//   - Send order to kitchen
//
// The cart is local state (right sidebar/drawer).
// When submitted, order goes to GlobalContext orders array.
// ============================================================

import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useGlobal } from '../../context/GlobalContext';
import { useAuth } from '../../context/AuthContext';
import MenuItemCard from '../../components/cards/MenuItemCard';
import Button from '../../components/ui/Button';

function CreateOrder() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { menuItems, categories, createOrder } = useGlobal();

  // The table passed from WaiterDashboard via navigation state
  // If no table was passed, use a default object
  const selectedTable = location.state?.table || { id: 0, name: 'Walk-in', seats: 0 };

  // ── LOCAL STATE ──────────────────────────────────────────
  const [cart, setCart] = useState([]);              // Array of cart items
  const [activeCategory, setActiveCategory] = useState('all'); // Category filter
  const [searchQuery, setSearchQuery] = useState('');           // Search text
  const [cartOpen, setCartOpen] = useState(false);              // Mobile cart drawer open/closed
  const [orderSent, setOrderSent] = useState(false);            // Order success state

  // ── FILTER MENU ITEMS ────────────────────────────────────
  const filteredItems = menuItems.filter((item) => {
    const matchCategory = activeCategory === 'all' || item.categoryId === parseInt(activeCategory);
    const matchSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch && item.available; // Only show available items
  });

  // ── CART FUNCTIONS ───────────────────────────────────────

  // Add item to cart (or increase quantity if already in cart)
  const addToCart = (item) => {
    setCart((prev) => {
      // Check if item is already in cart
      const existing = prev.find((c) => c.menuItemId === item.id);
      if (existing) {
        // Increase quantity of existing cart item
        return prev.map((c) =>
          c.menuItemId === item.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      // Add new item to cart
      return [
        ...prev,
        {
          menuItemId: item.id,
          name: item.name,
          price: item.price,
          quantity: 1,
          notes: '',
        },
      ];
    });
  };

  // Change quantity of a cart item (remove if quantity goes to 0)
  const updateQuantity = (menuItemId, delta) => {
    setCart((prev) => {
      return prev
        .map((c) =>
          c.menuItemId === menuItemId ? { ...c, quantity: c.quantity + delta } : c
        )
        .filter((c) => c.quantity > 0); // Remove items with 0 quantity
    });
  };

  // Update the special notes for a cart item
  const updateNotes = (menuItemId, notes) => {
    setCart((prev) =>
      prev.map((c) => (c.menuItemId === menuItemId ? { ...c, notes } : c))
    );
  };

  // Calculate cart total
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Count total items in cart (sum of all quantities)
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // ── SEND ORDER ───────────────────────────────────────────
  const handleSendOrder = () => {
    if (cart.length === 0) return; // Don't send empty order

    // Create the order in GlobalContext
    createOrder({
      tableId: selectedTable.id,
      tableName: selectedTable.name,
      waiter: user.name,
      items: cart,
      total: cartTotal,
    });

    setOrderSent(true); // Show success message
  };

  // ── ORDER SUCCESS SCREEN ─────────────────────────────────
  if (orderSent) {
    return (
      <div className="flex flex-col items-center justify-center min-h-96 text-center space-y-4">
        <div className="text-7xl">✅</div>
        <h2 className="text-2xl font-bold text-gray-800">Order Sent!</h2>
        <p className="text-gray-500">
          Order for <strong>{selectedTable.name}</strong> has been sent to the kitchen.
        </p>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => navigate('/waiter')}>
            ← Back to Tables
          </Button>
          <Button onClick={() => {
            setCart([]);
            setOrderSent(false);
          }}>
            New Order
          </Button>
        </div>
      </div>
    );
  }

  // ── CART SIDEBAR CONTENT ─────────────────────────────────
  const CartContent = () => (
    <div className="flex flex-col h-full">
      {/* Cart header */}
      <div className="p-4 border-b border-gray-100">
        <h2 className="font-bold text-gray-800">🛒 Order for {selectedTable.name}</h2>
        <p className="text-sm text-gray-500">{cartItemCount} items</p>
      </div>

      {/* Cart items */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {cart.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <div className="text-4xl mb-2">🛒</div>
            <p className="text-sm">No items yet. Add from the menu!</p>
          </div>
        ) : (
          cart.map((cartItem) => (
            <div key={cartItem.menuItemId} className="bg-gray-50 rounded-xl p-3">
              {/* Item name + price */}
              <div className="flex items-center justify-between mb-2">
                <p className="font-semibold text-sm text-gray-800 flex-1">{cartItem.name}</p>
                <p className="text-sm font-bold text-violet-600">
                  ${(cartItem.price * cartItem.quantity).toFixed(2)}
                </p>
              </div>

              {/* Quantity controls */}
              <div className="flex items-center gap-2 mb-2">
                <button
                  onClick={() => updateQuantity(cartItem.menuItemId, -1)}
                  className="w-7 h-7 rounded-lg bg-white border border-gray-200 text-gray-600 hover:bg-red-50 hover:border-red-200 hover:text-red-600 flex items-center justify-center font-bold transition-colors"
                >
                  −
                </button>
                <span className="w-6 text-center font-bold text-sm">{cartItem.quantity}</span>
                <button
                  onClick={() => updateQuantity(cartItem.menuItemId, 1)}
                  className="w-7 h-7 rounded-lg bg-white border border-gray-200 text-gray-600 hover:bg-green-50 hover:border-green-200 hover:text-green-600 flex items-center justify-center font-bold transition-colors"
                >
                  +
                </button>
                <span className="text-xs text-gray-400 ml-1">× ${cartItem.price.toFixed(2)}</span>
              </div>

              {/* Notes input */}
              <input
                type="text"
                placeholder="Special notes (e.g., no onions)..."
                value={cartItem.notes}
                onChange={(e) => updateNotes(cartItem.menuItemId, e.target.value)}
                className="w-full px-3 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-violet-300 bg-white"
              />
            </div>
          ))
        )}
      </div>

      {/* Cart footer with total + send button */}
      <div className="p-4 border-t border-gray-100 space-y-3">
        <div className="flex justify-between text-sm text-gray-600">
          <span>{cartItemCount} items</span>
          <span className="font-bold text-gray-800 text-base">${cartTotal.toFixed(2)}</span>
        </div>
        <Button
          fullWidth
          disabled={cart.length === 0}
          onClick={handleSendOrder}
        >
          🚀 Send to Kitchen
        </Button>
        <Button variant="secondary" fullWidth onClick={() => navigate('/waiter')}>
          ← Cancel
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex gap-6 h-full relative">
      
      {/* ── LEFT: MENU PANEL ─────────────────────────────── */}
      <div className="flex-1 space-y-4 min-w-0">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Create Order</h1>
            <p className="text-gray-500 text-sm">{selectedTable.name}</p>
          </div>
          {/* Mobile: Show cart button with item count badge */}
          <button
            className="lg:hidden relative bg-violet-600 text-white px-4 py-2 rounded-xl font-medium text-sm"
            onClick={() => setCartOpen(true)}
          >
            🛒 Cart
            {cartItemCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                {cartItemCount}
              </span>
            )}
          </button>
        </div>

        {/* Search */}
        <input
          type="text"
          placeholder="🔍 Search menu..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-300 bg-white shadow-sm"
        />

        {/* Category filter buttons */}
        {/* overflow-x-auto = horizontal scrolling on mobile */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setActiveCategory('all')}
            className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              activeCategory === 'all'
                ? 'bg-violet-600 text-white shadow-sm'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(String(cat.id))}
              className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeCategory === String(cat.id)
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {cat.icon} {cat.name}
            </button>
          ))}
        </div>

        {/* Menu Items Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {filteredItems.map((item) => (
            <MenuItemCard key={item.id} item={item} onAdd={addToCart} />
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <div className="text-5xl mb-3">🔍</div>
            <p>No items found</p>
          </div>
        )}
      </div>

      {/* ── RIGHT: CART PANEL (desktop only) ─────────────── */}
      {/* w-80 = fixed 320px width; hidden on mobile */}
      <aside className="hidden lg:flex flex-col w-80 bg-white rounded-2xl shadow-sm border border-gray-100 flex-shrink-0 overflow-hidden h-fit sticky top-0 max-h-screen">
        <CartContent />
      </aside>

      {/* ── MOBILE CART DRAWER ───────────────────────────── */}
      {cartOpen && (
        <>
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={() => setCartOpen(false)}
          />
          <aside className="fixed right-0 top-0 bottom-0 w-80 bg-white z-50 lg:hidden overflow-hidden flex flex-col shadow-xl">
            <button
              className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-gray-600 hover:bg-gray-200"
              onClick={() => setCartOpen(false)}
            >
              ✕
            </button>
            <CartContent />
          </aside>
        </>
      )}
    </div>
  );
}

export default CreateOrder;
