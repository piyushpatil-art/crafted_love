'use client';

import { useState, useEffect } from 'react';
import { Package, Search, Filter, Loader, Eye, TrendingUp, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import AdminPageLayout from '@/components/AdminPageLayout';
import OrderDetailModal from '@/components/OrderDetailModal';
import { useToast } from '@/app/context/ToastContext';

const STATUS_BADGE_COLORS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800',
  processing: 'bg-blue-100 text-blue-800',
  shipped: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

const STATUS_ICONS: Record<string, React.ReactNode> = {
  pending: <Clock size={16} />,
  processing: <TrendingUp size={16} />,
  shipped: <Package size={16} />,
  delivered: <CheckCircle size={16} />,
  cancelled: <AlertCircle size={16} />,
};

export default function OrdersPage() {
  const { addToast } = useToast();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Stats
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    totalRevenue: 0,
    deliveredOrders: 0,
  });

  useEffect(() => {
    fetchOrders();
  }, [searchTerm, statusFilter, currentPage]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '10',
        ...(statusFilter !== 'all' && { status: statusFilter }),
        ...(searchTerm && { search: searchTerm }),
      });

      const res = await fetch(`/api/admin/orders?${params}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch orders');
      }

      setOrders(data.orders);
      setPagination(data.pagination);

      // Calculate stats
      const allOrders = data.orders;
      const totalRevenue = allOrders.reduce((sum: number, order: any) => sum + order.totalAmount, 0);
      const deliveredOrders = allOrders.filter((o: any) => o.status === 'delivered').length;
      const pendingOrders = allOrders.filter((o: any) => o.status === 'pending').length;

      setStats({
        totalOrders: data.pagination.total,
        pendingOrders,
        totalRevenue,
        deliveredOrders,
      });
    } catch (error: any) {
      console.error('Failed to fetch orders:', error);
      addToast('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      setIsUpdating(true);

      // Optimistic update: Update UI immediately
      const updatedOrders = orders.map(o => 
        o._id === orderId ? { ...o, status: newStatus } : o
      );
      setOrders(updatedOrders);
      
      // Update modal with optimistic data
      if (selectedOrder._id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }

      // Make API request
      const res = await fetch('/api/admin/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, newStatus }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to update order status');
      }

      // Update with confirmed data from server
      setOrders(orders.map(o => o._id === orderId ? data.order : o));
      setSelectedOrder(data.order);
      addToast('Order status updated successfully! ✓');
    } catch (error: any) {
      console.error('Error updating order:', error);
      // Revert optimistic update on error
      fetchOrders();
      addToast(error.message || 'Error updating order status');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <AdminPageLayout
      title="Order Management"
      subtitle="View and manage all customer orders"
      filters={
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-4">
          {/* Search */}
          <div className="relative md:col-span-1">
            <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
            <input
              type="text"
              placeholder="Search order ID, customer..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-4 py-2 text-sm text-gray-900 placeholder-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f15286]"
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3 py-2 text-sm text-gray-900 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f15286]"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>

          {/* Info text */}
          <div className="text-sm text-gray-600 flex items-center">
            Showing {orders.length} of {pagination.total} orders
          </div>
        </div>
      }
    >
      {/* Stats Cards */}
      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Total Orders */}
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-semibold">Total Orders</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalOrders}</p>
              </div>
              <div className="bg-blue-50 p-3 rounded-lg">
                <Package size={28} className="text-blue-500" />
              </div>
            </div>
          </div>

          {/* Pending Orders */}
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-amber-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-semibold">Pending</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">{stats.pendingOrders}</p>
              </div>
              <div className="bg-amber-50 p-3 rounded-lg">
                <Clock size={28} className="text-amber-500" />
              </div>
            </div>
          </div>

          {/* Delivered Orders */}
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-semibold">Delivered</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">{stats.deliveredOrders}</p>
              </div>
              <div className="bg-green-50 p-3 rounded-lg">
                <CheckCircle size={28} className="text-green-500" />
              </div>
            </div>
          </div>

          {/* Total Revenue */}
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-[#f15286]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-semibold">Total Revenue</p>
                <p className="text-3xl font-bold text-[#f15286] mt-2">₹{stats.totalRevenue.toFixed(0)}</p>
              </div>
              <div className="bg-[#fdebf0] p-3 rounded-lg">
                <TrendingUp size={28} className="text-[#f15286]" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Orders Table */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <Loader className="animate-spin w-12 h-12 text-[#f15286] mx-auto mb-4" />
            <p className="text-gray-600">Loading orders...</p>
          </div>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <Package size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-500 text-lg">No orders found</p>
          <p className="text-gray-400 text-sm mt-1">Try adjusting your filters or search</p>
        </div>
      ) : (
        <>
          {/* Table */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Order ID</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Customer</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Items</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Amount</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Date</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {orders.map((order: any) => (
                    <tr key={order._id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4 text-sm font-mono font-semibold text-gray-800">
                        #{order._id.substring(0, 8).toUpperCase()}
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{order.shippingAddress.fullName}</p>
                          <p className="text-xs text-gray-500">{order.shippingAddress.phone}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        <span className="bg-gray-100 px-2 py-1 rounded text-xs font-semibold">{order.items.length} item{order.items.length > 1 ? 's' : ''}</span>
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-gray-800">
                        ₹{order.totalAmount.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <div className="flex items-center gap-2">
                          {STATUS_ICONS[order.status]}
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${STATUS_BADGE_COLORS[order.status]}`}>
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {new Date(order.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => {
                            setSelectedOrder(order);
                            setIsModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-2 bg-[#f15286] hover:bg-[#d83f70] text-white rounded-lg transition text-xs font-semibold"
                        >
                          <Eye size={14} />
                          <span className="hidden sm:inline">View</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="mt-6 flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Page {pagination.page} of {pagination.pages}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-semibold hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  Previous
                </button>
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`px-3 py-2 text-sm font-semibold rounded-lg transition ${
                      currentPage === page
                        ? 'bg-[#f15286] text-white'
                        : 'border border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage(Math.min(pagination.pages, currentPage + 1))}
                  disabled={currentPage === pagination.pages}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-semibold hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Order Detail Modal */}
      <OrderDetailModal
        isOpen={isModalOpen}
        order={selectedOrder}
        onClose={() => setIsModalOpen(false)}
        onStatusChange={handleStatusChange}
        isUpdating={isUpdating}
      />
    </AdminPageLayout>
  );
}
