'use client';

import { CreditCard, Search, TrendingUp } from 'lucide-react';
import AdminPageLayout from '@/components/AdminPageLayout';

export default function PaymentsPage() {
  return (
    <AdminPageLayout
      title="Payments & Refunds"
      subtitle="Track transactions and manage refunds"
      filters={
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-4">
          <div className="relative col-span-2 md:col-span-1">
            <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
            <input
              type="text"
              placeholder="Search transactions..."
              className="w-full pl-10 pr-4 py-2 text-sm text-gray-900 placeholder-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f15286]"
            />
          </div>
          <select className="px-3 py-2 text-sm text-gray-900 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f15286]">
            <option>All Transactions</option>
            <option>Successful</option>
            <option>Failed</option>
            <option>Refunded</option>
          </select>
        </div>
      }
    >
      {/* Coming Soon */}
      <div className="bg-white rounded-lg shadow-md p-12 text-center">
        <CreditCard size={48} className="mx-auto text-gray-400 mb-4" />
        <h2 className="text-xl font-bold text-gray-800 mb-2">Payment Management</h2>
        <p className="text-gray-500 mb-6">View transaction history, manage refunds, and track payment failures through Razorpay integration.</p>
        <button className="flex items-center gap-2 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition font-semibold mx-auto text-sm">
          <TrendingUp size={18} />
          Coming Soon
        </button>
      </div>
    </AdminPageLayout>
  );
}
