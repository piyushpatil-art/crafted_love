'use client';

import { ReactNode } from 'react';
import AdminPageHeader from './AdminPageHeader';

interface AdminPageLayoutProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  filters?: ReactNode;
  children: ReactNode;
}

export default function AdminPageLayout({
  title,
  subtitle,
  action,
  filters,
  children,
}: AdminPageLayoutProps) {
  return (
    <>
      {/* Unified Header with hamburger button */}
      <AdminPageHeader
        title={title}
        subtitle={subtitle}
        action={action}
        filters={filters}
      />

      {/* Content Area */}
      <main>
        <div className="max-w-7xl mx-auto px-4 py-6">
          {children}
        </div>
      </main>
    </>
  );
}
