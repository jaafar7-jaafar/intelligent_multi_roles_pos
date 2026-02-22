import React from 'react';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

const STATUS_CARD_STYLE = {
  pending:   'border-l-4 border-l-yellow-400',
  preparing: 'border-l-4 border-l-blue-400',
  ready:     'border-l-4 border-l-green-400',
  completed: 'border-l-4 border-l-gray-300',
};

const NEXT_STATUS = {
  pending:   { label: '👨‍🍳 Start Preparing', next: 'preparing', variant: 'orange' },
  preparing: { label: '✅ Mark Ready',        next: 'ready',     variant: 'success' },
  ready:     { label: '🎉 Complete',           next: 'completed', variant: 'secondary' },
};

function OrderCard({ order, onStatusChange, showActions = true }) {
  const items      = order.items      || [];
  const tableName  = order.table_name  || order.tableName  || 'Unknown Table';
  const waiterName = order.waiter_name || order.waiter     || '';
  const createdAt  = order.created_at  || order.createdAt  || new Date().toISOString();
  const total      = parseFloat(order.total) || 0;

  const time = new Date(createdAt).toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit',
  });

  const nextAction = NEXT_STATUS[order.status];

  return (
    <div className={`bg-white rounded-2xl shadow-sm ${STATUS_CARD_STYLE[order.status] || ''} overflow-hidden`}>

      {/* Order header */}
      <div className="p-4 flex items-center justify-between border-b border-gray-100">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-gray-800">Order #{order.id}</h3>
            <Badge status={order.status} />
          </div>
          <p className="text-sm text-gray-500 mt-0.5">
            🪑 {tableName} &nbsp;•&nbsp; 🕐 {time}
          </p>
          {waiterName && <p className="text-xs text-gray-400 mt-0.5">👤 {waiterName}</p>}
        </div>
        <div className="text-right">
          <p className="font-bold text-gray-800">${total.toFixed(2)}</p>
          <p className="text-xs text-gray-400">{items.length} item{items.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {/* Items list — always shown if items exist */}
      {items.length > 0 ? (
        <div className="p-4 space-y-2">
          {items.map((item, index) => (
            <div key={index} className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  {/* Quantity badge */}
                  <span className="bg-violet-100 text-violet-700 text-xs font-bold px-2 py-0.5 rounded-lg min-w-[28px] text-center">
                    ×{item.quantity}
                  </span>
                  {/* Food name */}
                  <span className="text-sm font-semibold text-gray-800">{item.name}</span>
                </div>
                {/* Notes */}
                {item.notes && item.notes.trim() !== '' && (
                  <p className="text-xs text-orange-600 mt-1 ml-9">📝 {item.notes}</p>
                )}
              </div>
              <span className="text-sm text-gray-500 flex-shrink-0 pt-0.5">
                ${(parseFloat(item.price) * item.quantity).toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      ) : (
        /* Fallback if items didn't load */
        <div className="px-4 py-3 text-xs text-gray-400 italic">
          {order.item_count ? `${order.item_count} item(s) — details loading...` : 'No items'}
        </div>
      )}

      {/* Action button */}
      {showActions && onStatusChange && nextAction && order.status !== 'completed' && (
        <div className="px-4 pb-4">
          <Button variant={nextAction.variant} fullWidth size="sm"
            onClick={() => onStatusChange(order.id, nextAction.next)}>
            {nextAction.label}
          </Button>
        </div>
      )}
    </div>
  );
}

export default OrderCard;