"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { ArrowLeft, Plus, Edit2, Trash2, MapPin, Check } from "lucide-react";
import { useToast } from "@/app/context/ToastContext";

interface Address {
    _id: string;
    fullName: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
    isDefault: boolean;
}

export default function AddressesPage() {
    const router = useRouter();
    const { data: session, status } = useSession();
    const { addToast } = useToast();

    const [addresses, setAddresses] = useState<Address[]>([]);
    const [loading, setLoading] = useState(true);
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        }
    }, [status, router]);

    useEffect(() => {
        if (status === "authenticated") {
            fetchAddresses();
        }
    }, [status]);

    const fetchAddresses = async () => {
        try {
            const res = await fetch("/api/user/addresses");
            const data = await res.json();

            if (res.ok) {
                setAddresses(data.addresses || []);
            } else {
                console.error("Failed to fetch addresses:", data);
            }
        } catch (error) {
            console.error("Error fetching addresses:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteAddress = async (id: string) => {
        try {
            const res = await fetch(`/api/user/addresses/${id}`, {
                method: "DELETE",
            });

            const data = await res.json();

            if (res.ok) {
                addToast(data.message || "Address deleted successfully");
                setAddresses(addresses.filter((addr) => addr._id !== id));
                setDeleteConfirm(null);
            } else {
                addToast(data.error || "Failed to delete address", "error");
            }
        } catch (error) {
            console.error("Error deleting address:", error);
            addToast("Something went wrong", "error");
        }
    };

    if (status === "loading" || loading) {
        return (
            <div className="min-h-screen bg-[#faf9f9] font-sans">
                <header className="bg-white sticky top-0 z-50 shadow-sm">
                    <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
                        <button onClick={() => router.back()} className="p-2 rounded-full hover:bg-slate-100 transition-colors text-slate-700">
                            <ArrowLeft size={22} strokeWidth={2} />
                        </button>
                        <h1 className="text-base font-bold tracking-tight text-slate-900">Saved Addresses</h1>
                        <div className="w-10"></div>
                    </div>
                </header>
                <div className="max-w-md mx-auto px-4 py-8">
                    <div className="animate-pulse space-y-4">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="h-32 bg-slate-200 rounded-xl"></div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#faf9f9] font-sans text-slate-800 pb-20">
            {/* Header */}
            <header className="bg-white sticky top-0 z-50 shadow-sm">
                <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
                    <button onClick={() => router.back()} className="p-2 rounded-full hover:bg-slate-100 transition-colors text-slate-700">
                        <ArrowLeft size={22} strokeWidth={2} />
                    </button>
                    <h1 className="text-base font-bold tracking-tight text-slate-900">Saved Addresses</h1>
                    <Link
                        href="/addresses/add"
                        className="p-2 rounded-full hover:bg-slate-100 transition-colors text-[#f15286]"
                    >
                        <Plus size={22} strokeWidth={2} />
                    </Link>
                </div>
            </header>

            <div className="max-w-md mx-auto px-4 pt-6">
                {addresses.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <div className="bg-[#fdebf0] p-6 rounded-full mb-6">
                            <MapPin size={40} className="text-[#f15286]" strokeWidth={1.5} />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 mb-2">No Addresses Yet</h2>
                        <p className="text-slate-500 text-sm mb-8 max-w-[260px]">
                            Add your first address to make checkout faster and easier.
                        </p>
                        <Link
                            href="/addresses/add"
                            className="bg-[#f15286] text-white font-bold py-3 px-8 rounded-2xl hover:bg-[#d83f70] transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
                        >
                            Add Address
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4 mb-6">
                        {addresses.map((address) => (
                            <div
                                key={address._id}
                                className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 relative group hover:shadow-md transition-all"
                            >
                                {/* Default Badge */}
                                {address.isDefault && (
                                    <div className="absolute top-3 right-3 bg-[#f15286] text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full flex items-center gap-1">
                                        <Check size={12} strokeWidth={3} />
                                        Default
                                    </div>
                                )}

                                {/* Address Details */}
                                <div className="pr-24 mb-3">
                                    <h3 className="font-bold text-slate-900 mb-1">{address.fullName}</h3>
                                    <p className="text-sm text-slate-600 mb-2">{address.phone}</p>
                                    <p className="text-sm text-slate-600">{address.addressLine1}</p>
                                    {address.addressLine2 && (
                                        <p className="text-sm text-slate-600">{address.addressLine2}</p>
                                    )}
                                    <p className="text-sm text-slate-600">
                                        {address.city}, {address.state} {address.pincode}
                                    </p>
                                    <p className="text-sm text-slate-600">{address.country}</p>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-2 pt-3 border-t border-slate-100">
                                    <Link
                                        href={`/addresses/edit/${address._id}`}
                                        className="flex-1 flex items-center justify-center gap-2 text-slate-700 hover:text-[#f15286] font-semibold text-sm transition-colors py-2"
                                    >
                                        <Edit2 size={16} />
                                        Edit
                                    </Link>
                                    <button
                                        onClick={() =>
                                            deleteConfirm === address._id
                                                ? handleDeleteAddress(address._id)
                                                : setDeleteConfirm(address._id)
                                        }
                                        className={`flex-1 text-sm font-semibold py-2 transition-colors ${
                                            deleteConfirm === address._id
                                                ? "text-white bg-red-500 rounded-lg hover:bg-red-600"
                                                : "text-red-500 hover:text-red-600"
                                        }`}
                                    >
                                        {deleteConfirm === address._id ? "Confirm?" : "Delete"}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {addresses.length > 0 && (
                    <Link
                        href="/addresses/add"
                        className="w-full flex items-center justify-center gap-2 bg-[#f15286] text-white font-bold py-3 rounded-xl hover:bg-[#d83f70] transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
                    >
                        <Plus size={18} />
                        Add Another Address
                    </Link>
                )}
            </div>
        </div>
    );
}
