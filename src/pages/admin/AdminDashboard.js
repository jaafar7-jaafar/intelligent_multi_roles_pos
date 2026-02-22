import React from 'react';
import { useGlobal } from '../../context/GlobalContext';
import StatCard from '../../components/ui/StatCard';
import OrderCard from '../../components/cards/OrderCard';

function AdminDashboard() {
  const { orders, tables, menuItems, updateOrderStatus } = useGlobal();

  const totalSales    = orders.reduce((sum, o) => sum + (parseFloat(o.total) || 0), 0);
  const activeOrders  = orders.filter(o => o.status !== 'completed').length;
  const activeTables  = tables.filter(t => t.status === 'occupied').length;
  const availableItems = menuItems.filter(m => m.available).length;

  // FIX: backend returns created_at (snake_case)
  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.created_at || b.createdAt) - new Date(a.created_at || a.createdAt))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Overview of today's restaurant performance</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Revenue"   value={`$${totalSales.toFixed(2)}`}          icon="💰" color="bg-green-100 text-green-600"  subtitle="Today's earnings" />
        <StatCard title="Active Orders"   value={activeOrders}                          icon="📋" color="bg-violet-100 text-violet-600" subtitle="In progress now" />
        <StatCard title="Occupied Tables" value={`${activeTables} / ${tables.length}`} icon="🪑" color="bg-blue-100 text-blue-600"    subtitle={`${tables.length - activeTables} tables free`} />
        <StatCard title="Menu Items"      value={availableItems}                        icon="🍽️" color="bg-orange-100 text-orange-600" subtitle={`${menuItems.length - availableItems} unavailable`} />
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-800">Recent Orders</h2>
          <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm font-medium">
            {orders.length} total
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {recentOrders.map(order => (
            <OrderCard key={order.id} order={order} onStatusChange={updateOrderStatus} showActions={true} />
          ))}
        </div>
        {orders.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <div className="text-5xl mb-3">📭</div>
            <p>No orders yet today</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
