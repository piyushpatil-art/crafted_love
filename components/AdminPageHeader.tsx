'use client';

import { ReactNode } from 'react';
import { Menu, X } from 'lucide-react';
import { useSidebar } from '@/context/SidebarContext';

interface AdminPageHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  filters?: ReactNode;
}

export default function AdminPageHeader({
  title,
  subtitle,
  action,
  filters,
}: AdminPageHeaderProps) {
  const { isOpen, toggleSidebar, closeSidebar } = useSidebar();

  return (
    <>
      {/* Mobile Header - Scrolls with content */}
      <header className="md:hidden bg-white border-b border-gray-200 pt-3 pb-3 px-4">
        {/* Title Row - Hamburger button + title aligned horizontally */}
        <div className="flex items-center gap-3 mb-2 min-h-10">
          {/* Hamburger Toggle Button */}
          <button
            onClick={toggleSidebar}
            className="shrink-0 flex items-center justify-center w-10 h-10 bg-[#f15286] text-white rounded-lg hover:bg-[#d83f70] transition-colors"
            aria-label="Toggle menu"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          {/* Page Title - Prevent shrinking and wrapping */}
          <h1 className="text-base font-bold text-gray-800 shrink-0 whitespace-nowrap">
            {title}
          </h1>
        </div>

        {/* Subtitle Row - Aligned under title with button spacing */}
        {subtitle && (
          <p className="text-xs text-gray-600 pl-16 mb-2 line-clamp-1">
            {subtitle}
          </p>
        )}

        {/* Action Buttons Row */}
        {action && (
          <div className="flex gap-2 justify-end mt-2">
            {action}
          </div>
        )}
      </header>

      {/* Desktop Header - Sticky */}
      <header className="hidden md:block bg-white border-b border-gray-200 shadow-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-800">{title}</h1>
              {subtitle && (
                <p className="text-gray-600 text-sm mt-1">{subtitle}</p>
              )}
            </div>
            {action && (
              <div className="flex items-center gap-2 shrink-0">
                {action}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Filters Section */}
      {filters && (
        <div className="bg-white border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-4 py-4">
            {filters}
          </div>
        </div>
      )}
    </>
  );
}
