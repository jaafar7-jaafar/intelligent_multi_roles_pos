// ============================================================
// Modal.js - Reusable Dialog/Popup Component
// ============================================================
// A modal is a popup window that appears ON TOP of the page.
// It "blocks" interaction with the rest of the page.
//
// Used for:
//   - Add/Edit menu item form
//   - Confirm delete actions
//   - Add user form
//
// Props:
//   isOpen   = boolean, whether to show or hide the modal
//   onClose  = function to call when closing (clicking X or overlay)
//   title    = modal header text
//   children = the content inside the modal
// ============================================================

import React from 'react';

function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  // If isOpen is false, render nothing (modal is hidden)
  if (!isOpen) return null;

  // Size options for the modal width
  const sizes = {
    sm: 'max-w-sm',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  return (
    // Fixed overlay: covers the ENTIRE screen
    // inset-0 = top:0, left:0, right:0, bottom:0
    // z-50 = high z-index so it appears above everything
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      
      {/* Dark semi-transparent background overlay */}
      {/* Clicking it closes the modal */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onClose}
      />

      {/* Modal box */}
      {/* z-10 = above the overlay */}
      {/* relative = needed for z-index to work with the overlay */}
      <div className={`relative bg-white rounded-2xl shadow-xl w-full ${sizes[size]} max-h-[90vh] flex flex-col`}>
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100 flex-shrink-0">
          <h2 className="text-lg font-bold text-gray-800">{title}</h2>
          {/* Close button (X) */}
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Modal Content - scrollable if content is too tall */}
        <div className="p-6 overflow-y-auto flex-1">
          {children}
        </div>
      </div>
    </div>
  );
}

export default Modal;
