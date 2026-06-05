'use client';

import { useState, useEffect } from 'react';
import { Users, Search, Eye, Ban, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import AdminPageLayout from '@/components/AdminPageLayout';
import UserDetailModal from '@/components/UserDetailModal';
import { useToast } from '@/app/context/ToastContext';

interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  address?: {
    address?: string;
    city?: string;
    state?: string;
  };
  isBlocked: boolean;
  createdAt: string;
  ordersCount: number;
  totalSpent: number;
  lastOrderDate?: string;
}

interface PaginationData {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export default function UsersPage() {
  const { addToast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [userOrders, setUserOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all, active, blocked
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationData>({ total: 0, page: 1, limit: 10, pages: 1 });
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch users
  const fetchUsers = async (page: number = 1, searchQuery: string = '', statusFilter: string = 'all') => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        search: searchQuery,
        status: statusFilter,
      });

      console.log("🔍 [fetchUsers] Fetching with params:", { page, search: searchQuery, status: statusFilter });

      const response = await fetch(`/api/admin/users?${params}`);
      console.log("📥 [fetchUsers] Response status:", response.status);
      
      const data = await response.json();
      console.log("📥 [fetchUsers] Response data users count:", data.users?.length, "pagination:", data.pagination);

      if (!response.ok) throw new Error(data.error);

      setUsers(data.users.map((u: any) => ({
        ...u,
        isBlocked: u.isBlocked ?? false, // Ensure isBlocked is boolean
      })));
      setPagination(data.pagination);
    } catch (error) {
      addToast('Failed to fetch users');
      console.error('❌ [fetchUsers] Error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch user orders
  const fetchUserOrders = async (userId: string) => {
    try {
      const response = await fetch(`/api/orders?userId=${userId}`);
      const data = await response.json();
      setUserOrders(data.orders || []);
    } catch (error) {
      console.error('Error fetching user orders:', error);
      setUserOrders([]);
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchUsers(1, '', 'all');
  }, []);

  // Search handler
  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
    fetchUsers(1, value, filter);
  };

  // Filter handler
  const handleFilterChange = (newFilter: string) => {
    setFilter(newFilter);
    setCurrentPage(1);
    fetchUsers(1, search, newFilter);
  };

  // View user details
  const handleViewUser = async (user: User) => {
    // Ensure user data has isBlocked as boolean
    const userWithDefaults = {
      ...user,
      isBlocked: user.isBlocked ?? false,
    };
    console.log("👁️ [handleViewUser] Opening modal for user:", { name: user.name, isBlocked: userWithDefaults.isBlocked });
    setSelectedUser(userWithDefaults);
    setIsModalOpen(true);
    await fetchUserOrders(user._id);
  };

  // Close modal
  const handleCloseModal = async () => {
    setIsModalOpen(false);
    setSelectedUser(null);
    // Refetch to get latest data after modal close
    await fetchUsers(currentPage, search, filter);
  };

  // Toggle user block status
  const handleStatusChange = async (userId: string, isBlocked: boolean) => {
    try {
      setUpdating(true);
      console.log("🔄 [handleStatusChange] Starting - userId:", userId, "isBlocked:", isBlocked);
      
      const requestBody = { userId, isBlocked };
      console.log("📤 [handleStatusChange] Sending request:", requestBody);
      
      const response = await fetch('/api/admin/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      console.log("📥 [handleStatusChange] Response status:", response.status);
      
      const data = await response.json();
      console.log("📥 [handleStatusChange] Response data:", data);

      if (!response.ok) {
        throw new Error(data.error || "Failed to update user");
      }

      console.log("✓ [handleStatusChange] Update successful");

      // Update both list and modal
      const updatedUsers = users.map(u => u._id === userId ? { ...u, isBlocked } : u);
      setUsers(updatedUsers);
      if (selectedUser?._id === userId) {
        setSelectedUser({ ...selectedUser, isBlocked });
      }

      addToast(`User ${isBlocked ? 'blocked' : 'unblocked'} successfully`);
      
      // Refetch to ensure data is fresh and reset to page 1 after status change
      setCurrentPage(1);
      await fetchUsers(1, search, filter);
    } catch (error) {
      console.error("❌ [handleStatusChange] Error:", error);
      addToast('Failed to update user status');
    } finally {
      setUpdating(false);
    }
  };

  // Pagination handlers
  const handlePreviousPage = () => {
    if (currentPage > 1) {
      const newPage = currentPage - 1;
      setCurrentPage(newPage);
      fetchUsers(newPage, search, filter);
    }
  };

  const handleNextPage = () => {
    if (currentPage < pagination.pages) {
      const newPage = currentPage + 1;
      setCurrentPage(newPage);
      fetchUsers(newPage, search, filter);
    }
  };

  const handlePageClick = (page: number) => {
    setCurrentPage(page);
    fetchUsers(page, search, filter);
  };

  return (
    <AdminPageLayout
      title="User Management"
      subtitle={`Manage customers and admin accounts • Total: ${pagination.total} users`}
      filters={
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3">
          <div className="relative col-span-2">
            <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or phone..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm text-gray-900 placeholder-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f15286]"
            />
          </div>
          <select
            value={filter}
            onChange={(e) => handleFilterChange(e.target.value)}
            className="px-3 py-2 text-sm text-gray-900 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f15286]"
          >
            <option value="all">All Users</option>
            <option value="active">Active</option>
            <option value="blocked">Blocked</option>
          </select>
        </div>
      }
    >
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader size={40} className="text-gray-400 animate-spin" />
        </div>
      ) : users.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <Users size={48} className="mx-auto text-gray-400 mb-4" />
          <h2 className="text-xl font-bold text-gray-800 mb-2">No Users Found</h2>
          <p className="text-gray-500">Try adjusting your search or filter criteria</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Table */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="px-6 py-3 text-left font-semibold text-gray-700">Name</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-700 hidden md:table-cell">Phone</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-700 hidden lg:table-cell">Joined Date</th>
                    <th className="px-6 py-3 text-center font-semibold text-gray-700">Orders</th>
                    <th className="px-6 py-3 text-center font-semibold text-gray-700 hidden md:table-cell">Spent</th>
                    <th className="px-6 py-3 text-center font-semibold text-gray-700">Status</th>
                    <th className="px-6 py-3 text-center font-semibold text-gray-700">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user._id} className="border-b border-gray-200 hover:bg-gray-50 transition">
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-semibold text-gray-900">{user.name}</p>
                          <p className="text-xs text-gray-500 md:hidden">{user.phone || 'N/A'}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 hidden md:table-cell text-gray-700">{user.phone || 'N/A'}</td>
                      <td className="px-6 py-4 hidden lg:table-cell text-gray-700">
                        {new Date(user.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                          {user.ordersCount}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center hidden md:table-cell">
                        <span className="font-bold text-[#f15286]">₹{user.totalSpent.toFixed(0)}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        {user.isBlocked ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-800 rounded text-xs font-semibold">
                            <AlertCircle size={14} />
                            Blocked
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-semibold">
                            <CheckCircle size={14} />
                            Active
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => handleViewUser(user)}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-blue-500 text-white rounded text-xs font-semibold hover:bg-blue-600 transition"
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
            <div className="flex items-center justify-between bg-white rounded-lg shadow-md p-4">
              <button
                onClick={handlePreviousPage}
                disabled={currentPage === 1}
                className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                ← Previous
              </button>

              <div className="flex gap-1">
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => handlePageClick(page)}
                    className={`px-3 py-1 text-sm rounded-lg transition ${
                      currentPage === page
                        ? 'bg-[#f15286] text-white'
                        : 'border border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>

              <button
                onClick={handleNextPage}
                disabled={currentPage === pagination.pages}
                className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                Next →
              </button>
            </div>
          )}
        </div>
      )}

      {/* User Detail Modal */}
      <UserDetailModal
        isOpen={isModalOpen}
        user={selectedUser}
        userOrders={userOrders}
        onClose={handleCloseModal}
        onStatusChange={handleStatusChange}
        isUpdating={updating}
      />
    </AdminPageLayout>
  );
}
