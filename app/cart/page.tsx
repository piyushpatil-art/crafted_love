"use client";

import { useCart } from "../context/CartContext";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import BottomNav from "../../components/BottomNav";
import {
    ArrowLeft,
    Trash2,
    Tag,
    ShoppingBag,
    Home,
    Heart,
    User,
    ChevronRight,
} from "lucide-react";

export default function CartPage() {
    const router = useRouter();
    const { items, updateQty, removeItem, subtotal } = useCart();

    const shipping = 0; // free shipping
    const tax = parseFloat((subtotal * 0.07).toFixed(2));
    const total = subtotal + shipping + tax;

    return (
        <div className="min-h-screen bg-[#faf9f9] font-sans text-slate-800 pb-28">
            {/* Header */}
            <header className="bg-white sticky top-0 z-50 shadow-sm">
                <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
                    <button onClick={() => router.back()} className="p-2 rounded-full hover:bg-slate-100 transition-colors text-slate-700">
                        <ArrowLeft size={22} strokeWidth={2} />
                    </button>
                    <h1 className="text-base font-bold tracking-tight text-slate-900">My Cart</h1>
                    <button className="p-2 rounded-full hover:bg-slate-100 transition-colors text-slate-400">
                        {/* three dots */}
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <circle cx="5" cy="12" r="2" />
                            <circle cx="12" cy="12" r="2" />
                            <circle cx="19" cy="12" r="2" />
                        </svg>
                    </button>
                </div>
            </header>

            <div className="max-w-md mx-auto px-4 pt-5">

                {/* Cart Items */}
                {items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <div className="bg-[#fdebf0] p-6 rounded-full mb-5">
                            <ShoppingBag size={40} className="text-[#f15286]" strokeWidth={1.5} />
                        </div>
                        <h2 className="text-xl font-bold text-slate-800 mb-2">Your cart is empty</h2>
                        <p className="text-slate-400 text-sm mb-6">Add something beautiful to get started!</p>
                        <Link
                            href="/"
                            className="bg-[#f15286] text-white font-bold py-3.5 px-8 rounded-2xl hover:bg-[#d83f70] transition-colors"
                        >
                            Browse Collection
                        </Link>
                    </div>
                ) : (
                    <div className="flex flex-col gap-3">
                        {items.map((item) => (
                            <div
                                key={`${item.id}-${item.finish}`}
                                className="bg-white rounded-3xl p-4 flex items-center gap-4 shadow-sm border border-slate-100"
                            >
                                {/* Image */}
                                <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-100 flex-shrink-0 relative">
                                    <Image src={item.image || "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=200&auto=format&fit=crop"} alt={item.name || "Item"} fill className="object-cover" sizes="64px" />
                                </div>

                                {/* Info */}
                                <div className="flex-1 min-w-0">
                                    <p className="font-bold text-sm text-slate-800 truncate">{item.name}</p>
                                    <p className="text-[#f15286] text-xs font-medium mt-0.5">{item.finish}</p>

                                    {/* Qty controls */}
                                    <div className="flex items-center gap-2 mt-2">
                                        <button
                                            onClick={() => updateQty(item.id, item.finish, -1)}
                                            className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 text-sm font-bold flex items-center justify-center hover:bg-slate-200 transition-colors leading-none"
                                        >
                                            −
                                        </button>
                                        <span className="w-6 h-6 bg-[#f15286] text-white text-xs font-bold rounded-full flex items-center justify-center">
                                            {item.quantity}
                                        </span>
                                        <button
                                            onClick={() => updateQty(item.id, item.finish, 1)}
                                            className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 text-sm font-bold flex items-center justify-center hover:bg-slate-200 transition-colors leading-none"
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>

                                {/* Price + Delete */}
                                <div className="flex flex-col items-end gap-3 flex-shrink-0">
                                    <button
                                        onClick={() => removeItem(item.id, item.finish)}
                                        className="p-1.5 text-slate-300 hover:text-[#f15286] transition-colors"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                    <p className="text-base font-extrabold text-slate-900">
                                        ₹{(item.price * item.quantity).toFixed(2)}
                                    </p>
                                </div>
                            </div>
                        ))}

                        {/* Promo Code */}
                        <button className="flex items-center gap-2 text-[#f15286] text-sm font-semibold mt-1 hover:text-[#d83f70] transition-colors">
                            <Tag size={16} />
                            Add promo code or gift card
                        </button>

                        {/* Divider */}
                        <div className="border-t border-slate-100 my-2" />

                        {/* Order Summary */}
                        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 flex flex-col gap-3">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-500">Subtotal</span>
                                <span className="text-sm font-bold text-slate-800">₹{subtotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-500">Shipping</span>
                                <span className="text-sm font-bold text-green-500">Free</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-500">Tax</span>
                                <span className="text-sm font-bold text-slate-800">₹{tax.toFixed(2)}</span>
                            </div>
                            <div className="border-t border-slate-100 pt-3 flex justify-between items-center">
                                <span className="text-base font-extrabold text-slate-900">Total Order</span>
                                <span className="text-base font-extrabold text-[#f15286]">₹{total.toFixed(2)}</span>
                            </div>
                        </div>

                        {/* Checkout Button */}
                        <Link
                            href="/checkout"
                            className="w-full bg-[#f15286] hover:bg-[#d83f70] text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 text-base mt-1"
                        >
                            Checkout <ChevronRight size={20} />
                        </Link>
                    </div>
                )}
            </div>

            {/* Bottom Navigation */}
            <BottomNav />
        </div>
    );
}
