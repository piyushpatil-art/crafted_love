"use client";

import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import BottomNav from "../../components/BottomNav";
import { useState } from "react";
import { ArrowLeft, Heart, ShoppingBag, Home, User, Star, Check } from "lucide-react";

export default function WishlistPage() {
    const router = useRouter();
    const { items, toggleItem } = useWishlist();
    const { addItem } = useCart();
    const { addToast } = useToast();

    const [addedItems, setAddedItems] = useState<Record<string, boolean>>({});
    const [addedAll, setAddedAll] = useState(false);

    const handleAddToCart = (item: any) => {
        addItem({
            id: item.id,
            name: item.name,
            finish: "Default",
            price: item.price,
            image: item.image,
        });
        setAddedItems((prev) => ({ ...prev, [item.id]: true }));
        addToast(`Added ${item.name} to cart!`);
        setTimeout(() => {
            setAddedItems((prev) => ({ ...prev, [item.id]: false }));
        }, 2000);
    };

    const handleAddAll = () => {
        items.forEach((item) =>
            addItem({ id: item.id, name: item.name, finish: "Default", price: item.price, image: item.image })
        );
        setAddedAll(true);
        addToast(`Added ${items.length} items to cart!`);
        setTimeout(() => setAddedAll(false), 2000);
    };

    return (
        <div className="min-h-screen bg-[#faf9f9] font-sans text-slate-800 pb-28">
            {/* Header */}
            <header className="bg-white sticky top-0 z-50 shadow-sm">
                <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
                    <button onClick={() => router.back()} className="p-2 rounded-full hover:bg-slate-100 transition-colors text-slate-700">
                        <ArrowLeft size={22} strokeWidth={2} />
                    </button>
                    <h1 className="text-base font-bold tracking-tight text-slate-900">My Wishlist</h1>
                    <div className="w-9" /> {/* spacer */}
                </div>
            </header>

            <div className="max-w-md mx-auto px-4 pt-5">
                {items.length === 0 ? (
                    /* ── Empty State ── */
                    <div className="flex flex-col items-center justify-center py-24 text-center">
                        <div className="bg-[#fdebf0] p-6 rounded-full mb-5 relative">
                            <Heart size={44} className="text-[#f15286]" strokeWidth={1.5} />
                        </div>
                        <h2 className="text-xl font-bold text-slate-800 mb-2">Your wishlist is empty</h2>
                        <p className="text-slate-400 text-sm mb-8 max-w-xs">
                            Tap the heart ♡ on any product you love and it'll appear here.
                        </p>
                        <Link
                            href="/"
                            className="bg-[#f15286] text-white font-bold py-3.5 px-8 rounded-2xl hover:bg-[#d83f70] transition-colors shadow-md"
                        >
                            Discover Jewelry
                        </Link>
                    </div>
                ) : (
                    /* ── Item Grid ── */
                    <>
                        <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-4">
                            {items.length} {items.length === 1 ? "item" : "items"} saved
                        </p>

                        <div className="grid grid-cols-2 gap-4">
                            {items.map((item, idx) => (
                                <Link
                                    href={`/product/${item.id}`}
                                    key={item.id || idx}
                                    className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 flex flex-col group block"
                                >
                                    {/* Image */}
                                    <div className="relative aspect-square overflow-hidden bg-slate-100">
                                        <Image
                                            src={item.image || "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=200&auto=format&fit=crop"}
                                            alt={item.name || "Product"}
                                            fill
                                            sizes="(max-width: 640px) 50vw, 25vw"
                                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                        {/* Remove from wishlist */}
                                        <button
                                            onClick={(e) => {
                                                e.preventDefault();
                                                toggleItem(item);
                                            }}
                                            className="absolute top-2.5 right-2.5 p-2 bg-white/90 backdrop-blur-sm rounded-full text-[#f15286] hover:bg-[#fdebf0] transition-colors shadow-sm"
                                        >
                                            <Heart size={16} fill="#f15286" strokeWidth={2} />
                                        </button>
                                    </div>

                                    {/* Info */}
                                    <div className="p-3 flex flex-col flex-1">
                                        <p className="font-bold text-xs text-slate-800 leading-snug mb-0.5">{item.name}</p>
                                        <p className="text-[#f15286] text-[11px] font-medium mb-2">{item.category}</p>

                                        {/* Rating */}
                                        <div className="flex items-center gap-1 mb-3">
                                            <Star size={11} className="fill-amber-400 text-amber-400" />
                                            <span className="text-[11px] font-semibold text-slate-600">{item.rating}</span>
                                        </div>

                                        <div className="flex items-center justify-between mt-auto">
                                            <p className="text-sm font-extrabold text-slate-900">₹{item.price.toFixed(2)}</p>
                                            {/* Quick Add */}
                                            <button
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    handleAddToCart(item);
                                                }}
                                                className={`p-2 rounded-xl transition-colors ${addedItems[item.id]
                                                    ? "bg-[#f15286] text-white"
                                                    : "bg-[#fdebf0] hover:bg-[#f15286] text-[#f15286] hover:text-white"
                                                    }`}
                                                title="Add to cart"
                                            >
                                                {addedItems[item.id] ? (
                                                    <Check size={15} strokeWidth={3} />
                                                ) : (
                                                    <ShoppingBag size={15} strokeWidth={2} />
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>

                        {/* Move all to cart */}
                        <button
                            onClick={handleAddAll}
                            className={`w-full mt-6 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 ${addedAll
                                ? "bg-[#f15286] text-white scale-[0.99]"
                                : "bg-[#f15286] hover:bg-[#d83f70] text-white"
                                }`}
                        >
                            {addedAll ? (
                                <>
                                    <Check size={20} strokeWidth={3} />
                                    Added All to Cart ✓
                                </>
                            ) : (
                                <>
                                    <ShoppingBag size={18} strokeWidth={2.5} />
                                    Add All to Cart
                                </>
                            )}
                        </button>
                    </>
                )}
            </div>

            {/* Bottom Navigation */}
            <BottomNav />
        </div>
    );
}
