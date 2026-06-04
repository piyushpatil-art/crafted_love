'use client';

import { useState } from 'react';
import { X, ShieldCheck, ShieldX, TrendingUp, Package, Calendar } from 'lucide-react';

interface UserDetailModalProps {
  isOpen: boolean;
  user: any;
  userOrders: any[];
  onClose: () => void;
  onStatusChange: (userId: string, isBlocked: boolean) => Promise<void>;
  isUpdating?: boolean;
}

const STATUS_COLORS = {
  active: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
  blocked: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
};

const ORDER_STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800',
  processing: 'bg-blue-100 text-blue-800',
  shipped: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

export default function UserDetailModal({
  isOpen,
  user,
  userOrders = [],
  onClose,
  onStatusChange,
  isUpdating = false,
}: UserDetailModalProps) {
  if (!isOpen || !user) return null;

  const statusKey = user.isBlocked ? 'blocked' : 'active';
  const colorScheme = STATUS_COLORS[statusKey];

  const handleStatusChange = async () => {
    console.log("🔘 [UserDetailModal] Button clicked - current isBlocked:", user.isBlocked, "will change to:", !user.isBlocked);
    await onStatusChange(user._id, !user.isBlocked);
  };

  return (
    <div 
      className="fixed inset-0 bg-black/50 z-40 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`${colorScheme.bg} border-b ${colorScheme.border} sticky top-0 px-6 py-4 flex items-center justify-between`}>
          <div>
            <h2 className="text-lg font-bold text-gray-900">User Details</h2>
            <p className="text-sm text-gray-600 mt-1">{user.email}</p>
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
          {/* User Status Section */}
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">
              Account Status
            </label>
            <div className="flex items-center justify-between mb-4">
              <span className={`px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-2 ${
                user.isBlocked
                  ? 'bg-red-100 text-red-800'
                  : 'bg-green-100 text-green-800'
              }`}>
                {user.isBlocked ? (
                  <>
                    <ShieldX size={16} />
                    Blocked
                  </>
                ) : (
                  <>
                    <ShieldCheck size={16} />
                    Active
                  </>
                )}
              </span>
              <button
                onClick={handleStatusChange}
                disabled={isUpdating}
                className={`px-4 py-2 text-sm font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed ${
                  user.isBlocked
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-red-600 hover:bg-red-700 text-white'
                }`}
              >
                {isUpdating ? 'Updating...' : user.isBlocked ? 'Unblock User' : 'Block User'}
              </button>
            </div>
          </div>

          <div className="border-t border-gray-200" />

          {/* User Info */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-widest mb-3">
              Personal Information
            </label>
            <div className="space-y-3 text-sm bg-gray-50 p-4 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="text-gray-700 font-medium">Name:</span>
                <span className="font-semibold text-gray-900">{user.name}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-700 font-medium">Email:</span>
                <span className="font-mono text-xs text-gray-900">{user.email}</span>
              </div>
              {user.phone && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-700 font-medium">Phone:</span>
                  <span className="font-semibold text-gray-900">{user.phone}</span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span className="text-gray-700 font-medium">Joined Date:</span>
                <span className="font-semibold text-gray-900">
                  {new Date(user.createdAt).toLocaleDateString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-200" />

          {/* Address Info */}
          {user.address?.address && (
            <>
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-widest mb-3">
                  Address
                </label>
                <div className="space-y-2 text-sm bg-gray-50 p-4 rounded-lg">
                  <p className="font-semibold text-gray-900">{user.address.address}</p>
                  <p className="text-gray-700">
                    {user.address.city && `${user.address.city}, `}
                    {user.address.state} {user.address.postalCode}
                  </p>
                  {user.address.country && (
                    <p className="text-gray-700">{user.address.country}</p>
                  )}
                </div>
              </div>

              <div className="border-t border-gray-200" />
            </>
          )}

          {/* Order Stats */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-widest mb-3">
              Order Statistics
            </label>
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-600 font-medium">Total Orders</p>
                    <p className="text-2xl font-bold text-blue-700 mt-1">{userOrders.length}</p>
                  </div>
                  <Package size={24} className="text-blue-300" />
                </div>
              </div>
              <div className="bg-gradient-to-br from-pink-50 to-pink-100 p-4 rounded-lg border border-pink-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-600 font-medium">Total Spent</p>
                    <p className="text-2xl font-bold text-[#f15286] mt-1">
                      ₹{userOrders.reduce((sum: number, order: any) => sum + order.totalAmount, 0).toFixed(0)}
                    </p>
                  </div>
                  <TrendingUp size={24} className="text-pink-300" />
                </div>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-600 font-medium">Last Order</p>
                    <p className="text-sm font-bold text-green-700 mt-1">
                      {userOrders.length > 0
                        ? new Date(userOrders[userOrders.length - 1]?.createdAt).toLocaleDateString('en-IN')
                        : 'N/A'}
                    </p>
                  </div>
                  <Calendar size={24} className="text-green-300" />
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-200" />

          {/* Order History */}
          {userOrders.length > 0 && (
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-widest mb-3">
                Order History
              </label>
              <div className="space-y-3">
                {userOrders.map((order: any) => (
                  <div key={order._id} className="bg-gray-50 p-4 rounded-lg border border-gray-200 hover:border-gray-300 transition">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="font-semibold text-gray-900">#{order._id.substring(0, 8).toUpperCase()}</p>
                        <p className="text-xs text-gray-600 mt-1">
                          {new Date(order.createdAt).toLocaleDateString('en-IN')}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-[#f15286] text-lg">₹{order.totalAmount.toFixed(2)}</p>
                        <span className={`inline-block px-2 py-1 rounded text-xs font-semibold mt-1 ${ORDER_STATUS_COLORS[order.status]}`}>
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                      </div>
                    </div>
                    <div className="text-xs text-gray-600 mt-2">
                      <p>{order.items.length} item{order.items.length > 1 ? 's' : ''}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {userOrders.length === 0 && (
            <div className="text-center py-6">
              <Package size={32} className="mx-auto text-gray-300 mb-2" />
              <p className="text-gray-500 text-sm">No orders yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
