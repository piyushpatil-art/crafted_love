'use client';

import { Gift, Search, Plus } from 'lucide-react';
import AdminPageLayout from '@/components/AdminPageLayout';

export default function PromotionsPage() {
  return (
    <AdminPageLayout
      title="Promotions & Discounts"
      subtitle="Manage discount codes and promotions"
      action={
        <button className="flex items-center gap-2 bg-[#f15286] text-white font-semibold px-5 py-2.5 rounded-lg hover:bg-[#d83f70] transition whitespace-nowrap text-sm md:text-base">
          <Plus size={18} />
          <span className="hidden sm:inline">New Promotion</span>
        </button>
      }
      filters={
        <div className="relative max-w-sm">
          <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search promotions..."
            className="w-full pl-10 pr-4 py-2 text-sm text-gray-900 placeholder-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f15286]"
          />
        </div>
      }
    >
      {/* Coming Soon */}
      <div className="bg-white rounded-lg shadow-md p-12 text-center">
        <Gift size={48} className="mx-auto text-gray-400 mb-4" />
        <h2 className="text-xl font-bold text-gray-800 mb-2">Promotions Management</h2>
        <p className="text-gray-500 mb-6">Create and manage discount codes, flash sales, and promotional campaigns to boost sales.</p>
        <button className="flex items-center gap-2 px-6 py-2 bg-[#f15286] text-white rounded-lg hover:bg-[#d83f70] transition font-semibold mx-auto text-sm">
          <Plus size={18} />
          Coming Soon
        </button>
      </div>
    </AdminPageLayout>
  );
}
