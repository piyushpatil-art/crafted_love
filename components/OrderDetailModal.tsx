'use client';

import { useState } from 'react';
import { ReactNode } from 'react';
import { X, Copy, Check } from 'lucide-react';

interface OrderDetailModalProps {
  isOpen: boolean;
  order: any;
  onClose: () => void;
  onStatusChange: (orderId: string, newStatus: string) => Promise<void>;
  isUpdating?: boolean;
}

const STATUS_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  pending: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  processing: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  shipped: { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200' },
  delivered: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
  cancelled: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
};

const STATUS_BADGE_COLORS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800',
  processing: 'bg-blue-100 text-blue-800',
  shipped: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

// Button colors with high contrast for status transitions
const TRANSITION_BUTTON_COLORS: Record<string, { bg: string; text: string }> = {
  pending: { bg: 'bg-amber-600 hover:bg-amber-700', text: 'text-white' },
  processing: { bg: 'bg-blue-600 hover:bg-blue-700', text: 'text-white' },
  shipped: { bg: 'bg-indigo-600 hover:bg-indigo-700', text: 'text-white' },
  delivered: { bg: 'bg-green-600 hover:bg-green-700', text: 'text-white' },
  cancelled: { bg: 'bg-red-600 hover:bg-red-700', text: 'text-white' },
};

// Valid status transitions
const VALID_TRANSITIONS: Record<string, string[]> = {
  pending: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
};

export default function OrderDetailModal({
  isOpen,
  order,
  onClose,
  onStatusChange,
  isUpdating = false,
}: OrderDetailModalProps) {
  const [copiedPaymentId, setCopiedPaymentId] = useState(false);

  if (!isOpen || !order) return null;

  const availableStatuses = VALID_TRANSITIONS[order.status] || [];
  const colorScheme = STATUS_COLORS[order.status] || STATUS_COLORS.pending;

  const handleCopyPaymentId = () => {
    if (order.paymentId) {
      navigator.clipboard.writeText(order.paymentId);
      setCopiedPaymentId(true);
      setTimeout(() => setCopiedPaymentId(false), 2000);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-40"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed right-0 top-0 bottom-0 w-full md:w-96 bg-white shadow-2xl z-50 overflow-y-auto">
        {/* Header */}
        <div className={`${colorScheme.bg} border-b ${colorScheme.border} sticky top-0 px-6 py-4 flex items-center justify-between`}>
          <div>
            <h2 className="text-lg font-bold text-gray-900">Order Details</h2>
            <p className="text-sm text-gray-600 mt-1">#{order._id.substring(0, 8).toUpperCase()}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/50 rounded-lg transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Status Section */}
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">
              Order Status
            </label>
            <div className="flex items-center gap-3 mb-4">
              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${STATUS_BADGE_COLORS[order.status]}`}>
                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
              </span>
            </div>

            {/* Status Change Buttons */}
            {availableStatuses.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs text-gray-500 mb-3">Update status to:</p>
                {availableStatuses.map((status) => {
                  const buttonColors = TRANSITION_BUTTON_COLORS[status] || TRANSITION_BUTTON_COLORS.pending;
                  return (
                    <button
                      key={status}
                      onClick={() => onStatusChange(order._id, status)}
                      disabled={isUpdating}
                      className={`w-full px-4 py-3 text-sm font-bold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed ${buttonColors.bg} ${buttonColors.text} shadow-md`}
                    >
                      {status.charAt(0).toUpperCase() + status.slice(1)} →
                    </button>
                  );
                })}
              </div>
            )}

            {availableStatuses.length === 0 && (
              <p className="text-xs text-gray-500 italic">No status transitions available for this order</p>
            )}
          </div>

          <div className="border-t border-gray-200" />

          {/* Order Info */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-widest mb-3">
              Order Information
            </label>
            <div className="space-y-2 text-sm bg-gray-50 p-4 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="text-gray-700 font-medium">Order Date:</span>
                <span className="font-semibold text-gray-900">{new Date(order.createdAt).toLocaleDateString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-700 font-medium">Total Amount:</span>
                <span className="font-bold text-lg text-[#f15286]">₹{order.totalAmount.toFixed(2)}</span>
              </div>
              {order.paymentId && (
                <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                  <span className="text-gray-700 font-medium">Payment ID:</span>
                  <button
                    onClick={handleCopyPaymentId}
                    className="font-mono text-xs font-semibold text-gray-900 bg-white px-3 py-1 rounded border border-gray-200 hover:bg-gray-50 transition flex items-center gap-1 group"
                    title="Click to copy"
                  >
                    {copiedPaymentId ? (
                      <>
                        <Check size={12} className="text-green-600" />
                        <span className="text-green-600">Copied!</span>
                      </>
                    ) : (
                      <>
                        <span>{order.paymentId.substring(0, 12)}...</span>
                        <Copy size={12} className="text-gray-400 group-hover:text-gray-600" />
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-gray-200" />

          {/* Customer Info */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-widest mb-3">
              Customer
            </label>
            <div className="bg-gray-50 p-4 rounded-lg space-y-2">
              <p className="font-bold text-lg text-gray-900">{order.shippingAddress.fullName}</p>
              <p className="text-gray-700 font-mono">{order.shippingAddress.phone}</p>
            </div>
          </div>

          <div className="border-t border-gray-200" />

          {/* Shipping Address */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-widest mb-3">
              Shipping Address
            </label>
            <div className="bg-gray-50 p-4 rounded-lg space-y-2 text-sm">
              <p className="text-gray-900 font-medium">{order.shippingAddress.address}</p>
              <p className="text-gray-800">{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</p>
              <p className="text-gray-700">{order.shippingAddress.country}</p>
            </div>
          </div>

          <div className="border-t border-gray-200" />

          {/* Order Items */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-widest mb-3">
              Items ({order.items.length})
            </label>
            <div className="space-y-3">
              {order.items.map((item: any, idx: number) => (
                <div key={idx} className="flex gap-3 p-3 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition">
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-14 h-14 rounded object-cover flex-shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">{item.name}</p>
                    <p className="text-xs text-gray-700 font-medium">Qty: {item.quantity}</p>
                    {item.selectedFinish && (
                      <p className="text-xs text-gray-600">Finish: {item.selectedFinish}</p>
                    )}
                  </div>
                  <p className="text-sm font-bold text-gray-900 whitespace-nowrap">₹{(item.price * item.quantity).toFixed(2)}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-gray-200" />

          {/* Summary */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-gray-900">Total:</span>
              <span className="text-lg font-bold text-[#f15286]">₹{order.totalAmount.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
