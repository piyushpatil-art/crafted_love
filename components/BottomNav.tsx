"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Heart, ShoppingBag, User } from "lucide-react";
import { useCart } from "../app/context/CartContext";
import { useWishlist } from "../app/context/WishlistContext";

export default function BottomNav() {
  const pathname = usePathname();
  const { totalItems } = useCart();
  const { totalItems: wishlistCount } = useWishlist();

  const NAV_ITEMS = [
    { name: "Shop", href: "/", icon: Home, count: 0 },
    { name: "Wishlist", href: "/wishlist", icon: Heart, count: wishlistCount },
    { name: "Cart", href: "/cart", icon: ShoppingBag, count: totalItems },
    { name: "Profile", href: "/profile", icon: User, count: 0 },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white shadow-[0_-4px_20px_rgba(0,0,0,0.05)] border-t border-slate-100 flex items-center justify-around px-6 pb-4 pt-3 z-50 md:hidden">
      {NAV_ITEMS.map((item) => {
        const isActive = pathname === item.href;
        const Icon = item.icon;

        return (
          <Link
            key={item.name}
            href={item.href}
            className={`flex flex-col items-center gap-1 group transition-colors relative ${
              isActive ? "text-[#f15286]" : "text-slate-400 hover:text-[#f15286]"
            }`}
          >
            <div className="relative">
              <Icon
                className="group-hover:scale-110 transition-transform"
                size={22}
                strokeWidth={isActive ? 2.5 : 1.8}
              />
              {item.count > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-[#f15286] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center pointer-events-none">
                  {item.count}
                </span>
              )}
            </div>
            <span className={`text-[10px] ${isActive ? "font-bold text-[#f15286]" : "font-medium"}`}>
              {item.name}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
