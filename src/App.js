// ============================================================
// App.js - Main Application File
// ============================================================
// This is the "root" of the React application.
// It sets up:
//   1. Context providers (AuthContext, GlobalContext)
//   2. React Router - manages page navigation
//   3. Routes - maps URL paths to page components
// ============================================================

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import { GlobalProvider } from './context/GlobalContext';

import DashboardLayout from './layouts/DashboardLayout';
import PublicLayout from './layouts/PublicLayout';
import ProtectedRoute from './routes/ProtectedRoute';

import Login from './pages/auth/Login';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageMenu from './pages/admin/ManageMenu';
import ManageUsers from './pages/admin/ManageUsers';
import Reports from './pages/admin/Reports';
import WaiterDashboard from './pages/waiter/WaiterDashboard';
import CreateOrder from './pages/waiter/CreateOrder';
import KitchenDashboard from './pages/kitchen/KitchenDashboard';
import PublicMenu from './pages/public/PublicMenu';

function App() {
  return (
    <GlobalProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/menu" element={<PublicLayout><PublicMenu /></PublicLayout>} />

            <Route path="/admin" element={<ProtectedRoute roles={['admin']}><DashboardLayout><AdminDashboard /></DashboardLayout></ProtectedRoute>} />
            <Route path="/admin/menu" element={<ProtectedRoute roles={['admin']}><DashboardLayout><ManageMenu /></DashboardLayout></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><DashboardLayout><ManageUsers /></DashboardLayout></ProtectedRoute>} />
            <Route path="/admin/reports" element={<ProtectedRoute roles={['admin']}><DashboardLayout><Reports /></DashboardLayout></ProtectedRoute>} />

            <Route path="/waiter" element={<ProtectedRoute roles={['waiter']}><DashboardLayout><WaiterDashboard /></DashboardLayout></ProtectedRoute>} />
            <Route path="/waiter/order" element={<ProtectedRoute roles={['waiter']}><DashboardLayout><CreateOrder /></DashboardLayout></ProtectedRoute>} />

            <Route path="/kitchen" element={<ProtectedRoute roles={['kitchen']}><DashboardLayout><KitchenDashboard /></DashboardLayout></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </GlobalProvider>
  );
}

export default App;
