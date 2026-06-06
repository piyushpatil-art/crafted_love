"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { ArrowLeft } from "lucide-react";
import AddressForm from "@/components/AddressForm";

export default function EditAddressPage() {
    const router = useRouter();
    const params = useParams();
    const { status } = useSession();
    const [addressData, setAddressData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const addressId = params.id as string;

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        }
    }, [status, router]);

    useEffect(() => {
        if (status === "authenticated") {
            fetchAddress();
        }
    }, [status]);

    const fetchAddress = async () => {
        try {
            const res = await fetch("/api/user/addresses");
            const data = await res.json();

            if (res.ok && data.addresses) {
                const address = data.addresses.find((addr: any) => addr._id === addressId);
                if (address) {
                    setAddressData(address);
                } else {
                    router.push("/addresses");
                }
            }
        } catch (error) {
            console.error("Error fetching address:", error);
            router.push("/addresses");
        } finally {
            setLoading(false);
        }
    };

    if (loading || !addressData) {
        return (
            <div className="min-h-screen bg-[#faf9f9] font-sans">
                <header className="bg-white sticky top-0 z-50 shadow-sm">
                    <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
                        <button onClick={() => router.back()} className="p-2 rounded-full hover:bg-slate-100 transition-colors text-slate-700">
                            <ArrowLeft size={22} strokeWidth={2} />
                        </button>
                        <h1 className="text-base font-bold tracking-tight text-slate-900">Edit Address</h1>
                        <div className="w-10"></div>
                    </div>
                </header>
                <div className="max-w-md mx-auto px-4 py-8">
                    <div className="animate-pulse space-y-4">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="h-12 bg-slate-200 rounded-xl"></div>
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
                    <h1 className="text-base font-bold tracking-tight text-slate-900">Edit Address</h1>
                    <div className="w-10"></div>
                </div>
            </header>

            <div className="max-w-md mx-auto px-4 pt-6">
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                    <AddressForm
                        addressId={addressId}
                        initialData={addressData}
                        isEditing={true}
                    />
                </div>
            </div>
        </div>
    );
}
