import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGlobal } from '../../context/GlobalContext';

const POLL_INTERVAL = 8000; // 8 seconds

function WaiterDashboard() {
  const { tables, orders, refreshOrders } = useGlobal();
  const navigate = useNavigate();
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const countdownRef = useRef(POLL_INTERVAL / 1000);
  const [countdown,  setCountdown]  = useState(POLL_INTERVAL / 1000);

  // Auto-poll every 8 seconds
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

    return () => { clearInterval(countdownTimer); clearInterval(pollTimer); };
  }, [refreshOrders]);

  const handleManualRefresh = async () => {
    await refreshOrders();
    setLastRefresh(new Date());
    countdownRef.current = POLL_INTERVAL / 1000;
    setCountdown(POLL_INTERVAL / 1000);
  };

  const getTableOrder = (tableId) =>
    orders.find(o => (o.table_id || o.tableId) === tableId && o.status !== 'completed');

  const freeTables     = tables.filter(t => t.status === 'free').length;
  const occupiedTables = tables.filter(t => t.status === 'occupied').length;

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Restaurant Tables</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Click a free table to create a new order
            &nbsp;•&nbsp;
            <span className="text-violet-600 font-medium">auto-refresh in {countdown}s</span>
          </p>
        </div>
        <button
          onClick={handleManualRefresh}
          className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white px-3 py-1.5 rounded-xl text-xs font-medium transition-colors"
        >
          🔄 Refresh
        </button>
      </div>

      {/* Stats + last updated */}
      <div className="flex gap-4 items-center flex-wrap">
        <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3 flex items-center gap-2">
          <div className="w-3 h-3 bg-green-500 rounded-full" />
          <span className="text-green-700 font-semibold text-sm">{freeTables} Free</span>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex items-center gap-2">
          <div className="w-3 h-3 bg-red-500 rounded-full" />
          <span className="text-red-700 font-semibold text-sm">{occupiedTables} Occupied</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-400 ml-auto">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          Updated {lastRefresh.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </div>
      </div>

      {/* Tables grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {tables.map(table => {
          const activeOrder = getTableOrder(table.id);
          const isFree = table.status === 'free';
          return (
            <button
              key={table.id}
              onClick={() => navigate('/waiter/order', { state: { table } })}
              className={`relative rounded-2xl p-4 text-left transition-all duration-200 border-2 hover:scale-105 active:scale-95 ${
                isFree
                  ? 'bg-white border-green-200 hover:border-green-400 hover:shadow-md'
                  : 'bg-white border-red-200 hover:border-red-400 hover:shadow-md'
              }`}
            >
              <div className={`absolute top-3 right-3 w-2.5 h-2.5 rounded-full ${isFree ? 'bg-green-500' : 'bg-red-500'}`} />
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-2xl mb-3 ${isFree ? 'bg-green-50' : 'bg-red-50'}`}>
                🪑
              </div>
              <p className="font-bold text-gray-800 text-sm">{table.name}</p>
              <p className="text-xs text-gray-400 mt-0.5">👥 {table.seats} seats</p>
              {!isFree && activeOrder && (
                <div className="mt-2 pt-2 border-t border-red-100">
                  <p className="text-xs text-red-600 font-semibold">Order #{activeOrder.id}</p>
                  <p className={`text-xs font-medium capitalize mt-0.5 ${
                    activeOrder.status === 'ready' ? 'text-green-600' : 'text-gray-400'
                  }`}>
                    {activeOrder.status === 'ready' ? '✅ Ready to serve!' : activeOrder.status}
                  </p>
                </div>
              )}
              <div className={`mt-2 text-xs font-semibold ${isFree ? 'text-green-600' : 'text-red-600'}`}>
                {isFree ? '● Available' : '● Occupied'}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default WaiterDashboard;