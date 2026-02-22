// ============================================================
// index.js - Entry Point
// ============================================================
// This is the very first file that runs.
// It "mounts" the React app into the HTML page.
// The <div id="root"> in public/index.html is where React renders.
// ============================================================

import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css'; // Global styles including Tailwind
import App from './App';

// Find the <div id="root"> element in public/index.html
const root = ReactDOM.createRoot(document.getElementById('root'));

// Render the entire App inside that div
root.render(
  // StrictMode = helps find bugs during development (shows extra warnings)
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
