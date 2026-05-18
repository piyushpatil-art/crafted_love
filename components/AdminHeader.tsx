'use client';

import { ReactNode } from 'react';

interface AdminHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children?: ReactNode;
}

export default function AdminHeader({ title, subtitle, action, children }: AdminHeaderProps) {
  return (
    <>
      {/* Mobile Topbar - Scrolls with content, no fixed positioning */}
      <header className="md:hidden bg-white border-b border-gray-200 z-40 pt-3 pb-3 px-4">
        {/* Title Row - with menu button space + title in flex row */}
        <div className="flex items-center gap-3 mb-2 min-h-10">
          {/* Reserved space for hamburger menu button */}
          <div className="shrink-0 w-10" />
          {/* Title - prevent shrinking and wrapping */}
          <h1 className="text-base font-bold text-gray-800 shrink-0 whitespace-nowrap">
            {title}
          </h1>
        </div>

        {/* Subtitle Row - aligned under title with menu button spacing */}
        {subtitle && (
          <p className="text-xs text-gray-600 pl-16 mb-2 line-clamp-1">
            {subtitle}
          </p>
        )}

        {/* Action Button Row - full width below */}
        {action && (
          <div className="flex gap-2 justify-end mt-2">
            {action}
          </div>
        )}
      </header>

      {/* Desktop Header */}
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

      {/* Filter/Search Section - Responsive */}
      {children && (
        <div className="bg-white border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-4 py-4">
            {children}
          </div>
        </div>
      )}
    </>
  );
}
