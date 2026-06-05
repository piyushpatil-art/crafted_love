'use client';

import { Settings, Save, AlertCircle } from 'lucide-react';
import AdminPageLayout from '@/components/AdminPageLayout';

export default function SettingsPage() {
  return (
    <AdminPageLayout
      title="Settings"
      subtitle="Configure site settings and preferences"
      action={
        <button className="flex items-center gap-2 px-5 py-2.5 bg-[#f15286] text-white rounded-lg hover:bg-[#d83f70] transition font-semibold text-sm md:text-base whitespace-nowrap">
          <Save size={18} />
          <span className="hidden sm:inline">Save Changes</span>
        </button>
      }
    >
      {/* General Settings */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6 max-w-2xl mx-auto">
        <h2 className="text-xl font-bold text-gray-800 mb-4">General Settings</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Free Shipping Threshold (₹)</label>
            <input
              type="number"
              placeholder="e.g., 500"
              className="w-full px-4 py-2 text-gray-900 placeholder-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f15286]"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Tax Rate (%)</label>
            <input
              type="number"
              placeholder="e.g., 18"
              className="w-full px-4 py-2 text-gray-900 placeholder-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f15286]"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Default Currency</label>
            <select className="w-full px-4 py-2 text-gray-900 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f15286]">
              <option>INR (₹)</option>
              <option>USD ($)</option>
              <option>EUR (€)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Payment Settings */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6 max-w-2xl mx-auto">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Payment Settings</h2>
        
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4 flex gap-3">
          <AlertCircle size={20} className="text-blue-600 shrink-0 mt-0.5" />
          <p className="text-sm text-blue-800">Razorpay is configured. Keys are hidden for security.</p>
        </div>

        <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition font-semibold text-sm">
          Test Payment Gateway
        </button>
      </div>

      {/* Email Settings */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6 max-w-2xl mx-auto">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Email Notifications</h2>
        
        <div className="space-y-3">
          <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
            <input type="checkbox" defaultChecked className="w-4 h-4" />
            <span className="text-sm font-semibold text-gray-700">Order Confirmation Emails</span>
          </label>
          <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
            <input type="checkbox" defaultChecked className="w-4 h-4" />
            <span className="text-sm font-semibold text-gray-700">Low Stock Alerts</span>
          </label>
          <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
            <input type="checkbox" className="w-4 h-4" />
            <span className="text-sm font-semibold text-gray-700">New Review Notifications</span>
          </label>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-2xl mx-auto">
        <h2 className="text-xl font-bold text-red-800 mb-4">Danger Zone</h2>
        
        <button className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition font-semibold text-sm">
          Reset All Data
        </button>
        <p className="text-sm text-red-700 mt-2">This action cannot be undone.</p>
      </div>

      {/* Mobile Cancel Button */}
      <div className="md:hidden mt-6 max-w-2xl mx-auto">
        <button className="w-full px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition font-semibold">
          Cancel
        </button>
      </div>
    </AdminPageLayout>
  );
}
