'use client';

import { Star, Search, Trash2 } from 'lucide-react';
import AdminPageLayout from '@/components/AdminPageLayout';

export default function ReviewsPage() {
  return (
    <AdminPageLayout
      title="Reviews & Ratings"
      subtitle="Moderate and manage product reviews"
      filters={
        <div className="relative max-w-sm">
          <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search reviews..."
            className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f15286]"
          />
        </div>
      }
    >
      {/* Coming Soon */}
      <div className="bg-white rounded-lg shadow-md p-12 text-center">
        <Star size={48} className="mx-auto text-gray-400 mb-4" />
        <h2 className="text-xl font-bold text-gray-800 mb-2">Review Management</h2>
        <p className="text-gray-500 mb-6">Manage customer reviews and ratings for products. Delete inappropriate content and respond to feedback.</p>
        <button className="flex items-center gap-2 px-6 py-2 bg-[#f15286] text-white rounded-lg hover:bg-[#d83f70] transition font-semibold mx-auto text-sm">
          <Trash2 size={18} />
          Coming Soon
        </button>
      </div>
    </AdminPageLayout>
  );
}
