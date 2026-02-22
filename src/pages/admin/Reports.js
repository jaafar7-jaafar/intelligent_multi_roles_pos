import React from 'react';
import { useGlobal } from '../../context/GlobalContext';
import StatCard from '../../components/ui/StatCard';

function Reports() {
  const { orders, menuItems } = useGlobal();

  const totalRevenue  = orders.reduce((sum, o) => sum + (parseFloat(o.total) || 0), 0);
  const avgOrderValue = orders.length > 0 ? totalRevenue / orders.length : 0;

  // FIX: backend's order_items use menu_item_id (snake_case)
  const itemCounts = {};
  orders.forEach(order => {
    (order.items || []).forEach(item => {
      // Support both menu_item_id (backend) and menuItemId (frontend-created)
      const key = item.menu_item_id || item.menuItemId || item.name;
      if (!itemCounts[key]) {
        itemCounts[key] = { count: 0, name: item.name, revenue: 0 };
      }
      itemCounts[key].count   += item.quantity;
      itemCounts[key].revenue += parseFloat(item.price) * item.quantity;
    });
  });

  const sortedItems = Object.values(itemCounts).sort((a, b) => b.count - a.count).slice(0, 7);
  const maxCount    = sortedItems[0]?.count || 1;

  const statusCounts = {
    pending:   orders.filter(o => o.status === 'pending').length,
    preparing: orders.filter(o => o.status === 'preparing').length,
    ready:     orders.filter(o => o.status === 'ready').length,
    completed: orders.filter(o => o.status === 'completed').length,
  };

  const statusColors = {
    pending:   { bar: 'bg-yellow-400', text: 'text-yellow-700', bg: 'bg-yellow-50' },
    preparing: { bar: 'bg-blue-400',   text: 'text-blue-700',   bg: 'bg-blue-50' },
    ready:     { bar: 'bg-green-400',  text: 'text-green-700',  bg: 'bg-green-50' },
    completed: { bar: 'bg-gray-300',   text: 'text-gray-600',   bg: 'bg-gray-50' },
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Reports & Analytics</h1>
        <p className="text-gray-500 text-sm mt-1">Business performance overview</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Total Revenue"    value={`$${totalRevenue.toFixed(2)}`}  icon="💵" color="bg-green-100 text-green-600"  subtitle={`${orders.length} orders processed`} />
        <StatCard title="Avg. Order Value" value={`$${avgOrderValue.toFixed(2)}`} icon="📊" color="bg-blue-100 text-blue-600"    subtitle="Per order average" />
        <StatCard title="Menu Items"       value={menuItems.filter(m => m.available).length} icon="🍽️" color="bg-violet-100 text-violet-600" subtitle={`of ${menuItems.length} total items`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4">🏆 Most Ordered Items</h2>
          {sortedItems.length > 0 ? (
            <div className="space-y-3">
              {sortedItems.map((item, index) => (
                <div key={index}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                        index === 0 ? 'bg-yellow-100 text-yellow-700' :
                        index === 1 ? 'bg-gray-100 text-gray-600' :
                        index === 2 ? 'bg-orange-100 text-orange-700' : 'bg-gray-50 text-gray-500'
                      }`}>{index + 1}</span>
                      <span className="text-sm text-gray-700 font-medium">{item.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold text-gray-800">{item.count}x</span>
                      <span className="text-xs text-gray-400 ml-2">${item.revenue.toFixed(0)}</span>
                    </div>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-violet-500 rounded-full transition-all duration-500"
                      style={{ width: `${(item.count / maxCount) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-400">
              <div className="text-4xl mb-2">📊</div>
              <p>No order data yet</p>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4">📋 Orders by Status</h2>
          <div className="space-y-3">
            {Object.entries(statusCounts).map(([status, count]) => {
              const colors = statusColors[status];
              const percentage = orders.length > 0 ? Math.round((count / orders.length) * 100) : 0;
              return (
                <div key={status} className={`p-4 rounded-xl ${colors.bg}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`font-semibold capitalize text-sm ${colors.text}`}>{status}</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-lg font-bold ${colors.text}`}>{count}</span>
                      <span className="text-xs text-gray-400">{percentage}%</span>
                    </div>
                  </div>
                  <div className="h-1.5 bg-white bg-opacity-60 rounded-full overflow-hidden">
                    <div className={`h-full ${colors.bar} rounded-full transition-all duration-500`}
                      style={{ width: `${percentage}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between">
            <span className="text-sm text-gray-500 font-medium">Total Orders</span>
            <span className="font-bold text-gray-800">{orders.length}</span>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-violet-500 to-blue-600 rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold mb-1">Today's Summary</h3>
            <p className="text-violet-100 text-sm">
              {orders.length} orders processed • ${totalRevenue.toFixed(2)} in revenue
            </p>
          </div>
          <div className="text-5xl">📈</div>
        </div>
      </div>
    </div>
  );
}

export default Reports;
