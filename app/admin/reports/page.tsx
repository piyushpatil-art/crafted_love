'use client';

import { FileText, Download, TrendingUp } from 'lucide-react';
import AdminPageLayout from '@/components/AdminPageLayout';

export default function ReportsPage() {
  return (
    <AdminPageLayout
      title="Reports & Analytics"
      subtitle="View business reports and export data"
    >
      {/* Report Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          { title: 'Sales Report', icon: TrendingUp, color: 'bg-blue-100 text-blue-600' },
          { title: 'Product Performance', icon: FileText, color: 'bg-green-100 text-green-600' },
          { title: 'Customer Report', icon: FileText, color: 'bg-purple-100 text-purple-600' },
        ].map((report, idx) => (
          <div key={idx} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
            <div className={`${report.color} w-12 h-12 rounded-lg flex items-center justify-center mb-4`}>
              <report.icon size={24} />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">{report.title}</h3>
            <p className="text-sm text-gray-600 mb-4">Generate and download detailed reports</p>
            <button className="flex items-center gap-2 text-[#f15286] font-semibold hover:opacity-70 transition text-sm">
              <Download size={16} />
              Export
            </button>
          </div>
        ))}
      </div>

      {/* Coming Soon */}
      <div className="bg-white rounded-lg shadow-md p-12 text-center mt-8">
        <FileText size={48} className="mx-auto text-gray-400 mb-4" />
        <h2 className="text-xl font-bold text-gray-800 mb-2">Advanced Reports</h2>
        <p className="text-gray-500">Detailed analytics, sales trends, and business insights coming soon.</p>
      </div>
    </AdminPageLayout>
  );
}
