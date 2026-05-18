'use client';

import { Users, Search, Shield, Ban, Loader } from 'lucide-react';
import AdminPageLayout from '@/components/AdminPageLayout';

export default function UsersPage() {
  return (
    <AdminPageLayout
      title="User Management"
      subtitle="Manage customers and admin accounts"
      filters={
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-4">
          <div className="relative col-span-2 md:col-span-1">
            <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
            <input
              type="text"
              placeholder="Search users..."
              className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f15286]"
            />
          </div>
          <select className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f15286]">
            <option>All Users</option>
            <option>Customers</option>
            <option>Admins</option>
          </select>
          <button className="px-3 py-2 text-sm border border-[#f15286] text-[#f15286] rounded-lg hover:bg-[#fdebf0] transition font-semibold">
            Export
          </button>
        </div>
      }
    >
      {/* Coming Soon */}
      <div className="bg-white rounded-lg shadow-md p-12 text-center">
        <Users size={48} className="mx-auto text-gray-400 mb-4" />
        <h2 className="text-xl font-bold text-gray-800 mb-2">User Management</h2>
        <p className="text-gray-500 mb-6">This feature will be available soon with user role management and activity logs.</p>
        <div className="flex gap-4 justify-center flex-wrap">
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition text-sm">
            <Shield size={18} />
            Make Admin
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition text-sm">
            <Ban size={18} />
            Block User
          </button>
        </div>
      </div>
    </AdminPageLayout>
  );
}
