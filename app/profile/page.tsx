"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import BottomNav from "../../components/BottomNav";
import ProfilePhotoUploadModal from "@/components/ProfilePhotoUploadModal";
import {
    ArrowLeft,
    Settings,
    Heart,
    MapPin,
    CreditCard,
    ChevronRight,
    LogOut,
    Camera,
    UserCircle,
    ShoppingBag,
} from "lucide-react";

const ACCOUNT_SETTINGS = [
    { icon: Heart, label: "My Favorites", href: "/wishlist" },
    { icon: ShoppingBag, label: "My Orders", href: "/orders" },
    { icon: MapPin, label: "Saved Addresses", href: "/addresses" },
    { icon: CreditCard, label: "Payment Methods", href: "#" },
];

export default function ProfilePage() {
    const router = useRouter();
    const { data: session, status, update } = useSession();
    const [latestOrder, setLatestOrder] = useState<any>(null);
    const [showUploadModal, setShowUploadModal] = useState(false);

    useEffect(() => {
        if (status === "authenticated") {
            fetch("/api/orders?limit=1")
                .then(res => res.json())
                .then(data => {
                    if (data && data.length > 0 && !data.error) {
                        setLatestOrder(data[0]);
                    }
                })
                .catch(console.error);
        }
    }, [status]);

    return (
        <div className="min-h-screen bg-[#faf9f9] font-sans text-slate-800 pb-28">
            {/* Header */}
            <header className="bg-white sticky top-0 z-50 shadow-sm">
                <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
                    <button onClick={() => router.back()} className="p-2 rounded-full hover:bg-slate-100 transition-colors text-slate-700">
                        <ArrowLeft size={22} strokeWidth={2} />
                    </button>
                    <h1 className="text-base font-bold tracking-tight text-slate-900">
                        {status === "unauthenticated" ? "Account" : "My Profile"}
                    </h1>
                    {status === "authenticated" ? (
                        <button 
                            onClick={() => router.push("/settings")}
                            className="p-2 rounded-full hover:bg-slate-100 transition-colors text-[#f15286]"
                        >
                            <Settings size={20} strokeWidth={1.8} />
                        </button>
                    ) : (
                        <button className="p-2 rounded-full hover:bg-slate-100 transition-colors text-slate-500">
                            <Settings size={20} strokeWidth={1.8} />
                        </button>
                    )}
                </div>
            </header>

            <div className="max-w-md mx-auto px-4 pt-6">
                
                {status === "loading" ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center animate-pulse">
                        <div className="w-24 h-24 bg-slate-200 rounded-full mb-4"></div>
                        <div className="h-6 w-32 bg-slate-200 rounded-full mb-2"></div>
                        <div className="h-4 w-48 bg-slate-200 rounded-full"></div>
                    </div>
                ) : status === "unauthenticated" || !session?.user ? (
                    /* ── Guest View ── */
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="bg-[#fdebf0] p-6 rounded-full mb-6 relative">
                            <UserCircle size={48} className="text-[#f15286]" strokeWidth={1.5} />
                            <div className="absolute top-0 right-0 w-4 h-4 bg-[#f15286] rounded-full ring-4 ring-white"></div>
                        </div>
                        <h2 className="text-2xl font-extrabold text-slate-900 mb-3">Join Our <span className="text-[#f15286]">Boutique</span></h2>
                        <p className="text-slate-500 text-sm mb-8 max-w-[260px] leading-relaxed mx-auto">
                            Log in or create an account to save your favorite pieces, track orders, and get exclusive offers.
                        </p>
                        
                        <div className="w-full flex flex-col gap-3 px-4">
                            <Link
                                href="/login"
                                className="w-full bg-[#f15286] text-white font-bold py-4 rounded-2xl hover:bg-[#d83f70] transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
                            >
                                Log In
                            </Link>
                            <Link
                                href="/signup"
                                className="w-full bg-white text-slate-800 font-bold py-4 rounded-2xl border border-slate-200 hover:bg-slate-50 transition-all shadow-sm flex items-center justify-center"
                            >
                                Create Account
                            </Link>
                        </div>
                    </div>
                ) : (
                    /* ── Authenticated User View ── */
                    <>
                        {/* Profile Card */}
                        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 mb-5 relative overflow-hidden">
                            {/* Avatar */}
                            <div className="flex justify-center mb-4">
                                <div className="relative">
                                    <div className="w-24 h-24 rounded-full overflow-hidden ring-4 ring-[#fdebf0] relative bg-slate-100 flex items-center justify-center">
                                        {(session.user as any)?.profileImage ? (
                                            <Image
                                                src={(session.user as any).profileImage}
                                                alt={session.user.name || "User"}
                                                fill
                                                sizes="96px"
                                                className="object-cover object-top"
                                            />
                                        ) : (
                                            <UserCircle size={48} className="text-slate-400" strokeWidth={1.5} />
                                        )}
                                    </div>
                                    <button 
                                        onClick={() => setShowUploadModal(true)}
                                        className="absolute bottom-0 right-0 bg-[#f15286] text-white p-1.5 rounded-full shadow-md hover:bg-[#d83f70] transition-colors"
                                    >
                                        <Camera size={12} />
                                    </button>
                                </div>
                            </div>

                            {/* Name & Badge */}
                            <div className="text-center">
                                <h2 className="text-xl font-extrabold text-slate-900 mb-1.5">{session.user.name || "User"}</h2>
                                <span className="inline-block bg-[#fdebf0] text-[#f15286] text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full mb-2">
                                    {/* Display role or default badge */}
                                    {(session.user as { role?: string })?.role === "admin" ? "ADMINISTRATOR" : "BOUTIQUE MEMBER"}
                                </span>
                                <p className="text-slate-400 text-xs">{session.user.email}</p>
                            </div>
                        </div>

                        {latestOrder && (
                        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 mb-5">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Recent Purchase</h3>
                                <Link href="/orders" className="text-[#f15286] text-xs font-bold hover:text-[#d83f70] transition-colors">
                                    SEE ALL
                                </Link>
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-2xl overflow-hidden bg-slate-100 flex-shrink-0 relative">
                                    <Image
                                        src={latestOrder.items?.[0]?.image || "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=200"}
                                        alt={latestOrder.items?.[0]?.name || "Jewelry"}
                                        fill
                                        sizes="56px"
                                        className="object-cover"
                                    />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold text-slate-800 truncate">{latestOrder.items?.[0]?.name || "Boutique Item"}</p>
                                    <p className="text-[10px] uppercase font-bold tracking-widest text-[#f15286] mt-0.5">
                                        {latestOrder.status || "Processing"}
                                    </p>
                                    <Link href="/orders" className="mt-2 inline-block bg-slate-100 text-slate-700 text-[11px] font-bold px-4 py-1.5 rounded-xl hover:bg-slate-200 transition-colors flex items-center justify-center w-fit">
                                        View Order
                                    </Link>
                                </div>
                            </div>
                        </div>
                        )}

                        {/* Account & Settings */}
                        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden mb-5">
                            <div className="px-5 pt-4 pb-2">
                                <p className="text-[10px] font-bold text-slate-400 tracking-[0.15em] uppercase">
                                    Account &amp; Settings
                                </p>
                            </div>

                            {ACCOUNT_SETTINGS.map((item, i) => (
                                <Link
                                    href={item.href}
                                    key={i}
                                    className="flex items-center gap-4 px-5 py-4 hover:bg-[#fdf7f8] transition-colors border-t border-slate-50 group"
                                >
                                    <div className="w-9 h-9 rounded-xl bg-[#fdebf0] flex items-center justify-center flex-shrink-0 group-hover:bg-[#f15286] transition-colors">
                                        <item.icon size={18} className="text-[#f15286] group-hover:text-white transition-colors" strokeWidth={1.8} />
                                    </div>
                                    <span className="text-sm font-semibold text-slate-700 flex-1">{item.label}</span>
                                    <ChevronRight size={16} className="text-slate-300 group-hover:text-[#f15286] transition-colors" />
                                </Link>
                            ))}
                        </div>

                        {/* Sign Out */}
                        <button 
                            onClick={() => signOut({ callbackUrl: "/" })}
                            className="w-full flex items-center justify-center gap-2 text-slate-400 hover:text-[#f15286] transition-colors text-sm font-semibold py-3"
                        >
                            <LogOut size={16} />
                            Sign Out
                        </button>
                    </>
                )}
            </div>

            {/* Profile Photo Upload Modal */}
            {showUploadModal && (
                <ProfilePhotoUploadModal
                    onClose={() => setShowUploadModal(false)}
                    onSuccess={() => update()}
                />
            )}

            {/* Bottom Navigation */}
            <BottomNav />
        </div>
    );
}
