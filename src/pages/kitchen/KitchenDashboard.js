import React, { useState, useEffect, useRef } from 'react';
import { useGlobal } from '../../context/GlobalContext';
import OrderCard from '../../components/cards/OrderCard';

const POLL_INTERVAL = 5000; // 5 seconds

const COLUMNS = [
  { id: 'pending',   label: 'Pending',   icon: '⏳', headerColor: 'bg-yellow-50 border-yellow-200', textColor: 'text-yellow-700', countColor: 'bg-yellow-100 text-yellow-700' },
  { id: 'preparing', label: 'Preparing', icon: '👨‍🍳', headerColor: 'bg-blue-50 border-blue-200',   textColor: 'text-blue-700',   countColor: 'bg-blue-100 text-blue-700' },
  { id: 'ready',     label: 'Ready',     icon: '✅', headerColor: 'bg-green-50 border-green-200',  textColor: 'text-green-700',  countColor: 'bg-green-100 text-green-700' },
];

function KitchenDashboard() {
  const { orders, updateOrderStatus, refreshOrders } = useGlobal();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [countdown,   setCountdown]   = useState(POLL_INTERVAL / 1000);
  const countdownRef  = useRef(POLL_INTERVAL / 1000);

  // Live clock every second
  useEffect(() => {
    const clockTimer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(clockTimer);
  }, []);

  // Auto-poll orders every 5 seconds
  useEffect(() => {
    const countdownTimer = setInterval(() => {
      countdownRef.current -= 1;
      if (countdownRef.current <= 0) countdownRef.current = POLL_INTERVAL / 1000;
      setCountdown(countdownRef.current);
    }, 1000);

    const pollTimer = setInterval(async () => {
      await refreshOrders();
      setLastRefresh(new Date());
      countdownRef.current = POLL_INTERVAL / 1000;
      setCountdown(POLL_INTERVAL / 1000);
    }, POLL_INTERVAL);

    return () => {
      clearInterval(countdownTimer);
      clearInterval(pollTimer);
    };
  }, [refreshOrders]);

  const handleManualRefresh = async () => {
    await refreshOrders();
    setLastRefresh(new Date());
    countdownRef.current = POLL_INTERVAL / 1000;
    setCountdown(POLL_INTERVAL / 1000);
  };

  const getOrdersByStatus = (status) =>
    orders
      .filter(o => o.status === status)
      .sort((a, b) => new Date(a.created_at || a.createdAt) - new Date(b.created_at || b.createdAt));

  return (
    <div className="space-y-4">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Kitchen Display</h1>
          <p className="text-gray-500 text-sm">
            Auto-refreshes every {POLL_INTERVAL / 1000}s
            &nbsp;•&nbsp;
            <span className="text-violet-600 font-medium">next in {countdown}s</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleManualRefresh}
            className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors"
          >
            🔄 Refresh Now
          </button>
          <div className="bg-gray-800 text-white px-4 py-2 rounded-xl text-sm font-mono">
            🕐 {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
        </div>
      </div>

      {/* Last refresh indicator */}
      <div className="flex items-center gap-2 text-xs text-gray-400">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
        Last updated: {lastRefresh.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
      </div>

      {/* Kanban columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {COLUMNS.map(column => {
          const columnOrders = getOrdersByStatus(column.id);
          return (
            <div key={column.id} className="flex flex-col">
              <div className={`border rounded-2xl px-4 py-3 mb-3 flex items-center justify-between ${column.headerColor}`}>
                <div className="flex items-center gap-2">
                  <span className="text-xl">{column.icon}</span>
                  <span className={`font-bold ${column.textColor}`}>{column.label}</span>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-sm font-bold ${column.countColor}`}>
                  {columnOrders.length}
                </span>
              </div>

              <div className="space-y-3 flex-1">
                {columnOrders.map(order => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    onStatusChange={updateOrderStatus}
                    showActions={true}
                  />
                ))}
                {columnOrders.length === 0 && (
                  <div className={`border-2 border-dashed rounded-2xl p-6 text-center ${
                    column.id === 'pending'   ? 'border-yellow-200' :
                    column.id === 'preparing' ? 'border-blue-200'   : 'border-green-200'
                  }`}>
                    <div className="text-3xl mb-2 opacity-40">{column.icon}</div>
                    <p className="text-sm text-gray-400">No {column.label.toLowerCase()} orders</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Recently completed */}
      {orders.filter(o => o.status === 'completed').length > 0 && (
        <div className="mt-6">
          <h2 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
            <span>🎉</span> Recently Completed
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {orders.filter(o => o.status === 'completed').slice(-3).map(order => (
              <OrderCard key={order.id} order={order} showActions={false} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default KitchenDashboard;