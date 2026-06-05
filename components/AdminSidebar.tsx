"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  ShoppingBag,
  Package,
  Users,
  Star,
  CreditCard,
  Gift,
  Settings,
  FileText,
  LogOut,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { useSidebar } from "@/context/SidebarContext";

interface NavItem {
  label: string;
  icon: React.ReactNode;
  href: string;
}

const navItems: NavItem[] = [
  {
    label: "Dashboard",
    icon: <BarChart3 size={20} />,
    href: "/admin",
  },
  {
    label: "Product Management",
    icon: <ShoppingBag size={20} />,
    href: "/admin/products",
  },
  {
    label: "Order Management",
    icon: <Package size={20} />,
    href: "/admin/orders",
  },
  {
    label: "User Management",
    icon: <Users size={20} />,
    href: "/admin/users",
  },
  {
    label: "Reviews & Ratings",
    icon: <Star size={20} />,
    href: "/admin/reviews",
  },
  {
    label: "Payments & Refunds",
    icon: <CreditCard size={20} />,
    href: "/admin/payments",
  },
  {
    label: "Promotions",
    icon: <Gift size={20} />,
    href: "/admin/promotions",
  },
  {
    label: "Reports",
    icon: <FileText size={20} />,
    href: "/admin/reports",
  },
  {
    label: "Settings",
    icon: <Settings size={20} />,
    href: "/admin/settings",
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const { isOpen, closeSidebar } = useSidebar();

  const isActive = (href: string) => {
    // Exact match for dashboard to avoid matching all /admin/* routes
    if (href === "/admin") {
      return pathname === "/admin" || pathname === "/admin/";
    }
    // For all other routes, check exact match or subpaths
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <>
      {/* Overlay for Mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-45 md:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-screen w-64 bg-white border-r border-gray-200 shadow-lg z-50 overflow-y-auto transition-transform duration-300 ease-in-out md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo Section */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6">
          <Link
            href="/"
            className="flex items-center gap-2 group text-xl font-black tracking-tight"
          >
            <div className="text-[#f15286] flex-shrink-0 flex items-center justify-center transform group-hover:rotate-12 transition-transform">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m8 2 1.88 1.88" />
                <path d="M14.12 3.88 16 2" />
                <path d="M9 7.13v-1a3.003 3.003 0 1 1 6 0v1" />
                <path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6" />
                <path d="M12 20v-9" />
                <path d="M6.53 9C4.6 8.8 3 7.1 3 5" />
                <path d="M6 13H2" />
                <path d="M3 21c0-2.1 1.7-3.9 3.8-4" />
                <path d="M20.97 5c0 2.1-1.6 3.8-3.5 4" />
                <path d="M22 13h-4" />
                <path d="M17.2 17c2.1.1 3.8 1.9 3.8 4" />
              </svg>
            </div>
            <div className="flex flex-col flex-1 min-w-0">
              <span className="hidden sm:inline leading-tight">
                <span className="text-gray-900">Crafted</span><span className="text-[#f15286]">Love</span>
              </span>
              <span className="sm:hidden text-[#f15286] font-bold leading-tight">
                CL
              </span>
            </div>
          </Link>
          <p className="text-xs text-gray-500 mt-2 font-semibold">Admin Panel</p>
        </div>

        {/* Navigation Items */}
        <nav className="p-4">
          <div className="space-y-2">
            {navItems.map((item, idx) => (
              <Link
                key={idx}
                href={item.href}
                onClick={closeSidebar}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${
                  isActive(item.href)
                    ? "bg-[#fdebf0] text-[#f15286]"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            ))}
          </div>
        </nav>

        {/* Divider */}
        <div className="mx-4 border-t border-gray-200 my-4" />

        {/* Logout Button */}
        <div className="p-4">
          <button
            onClick={() => signOut({ redirectTo: "/" })}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-red-600 hover:bg-red-50 transition-all"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
