"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ArrowLeft } from "lucide-react";
import AddressForm from "@/components/AddressForm";

export default function AddAddressPage() {
    const router = useRouter();
    const { status } = useSession();

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        }
    }, [status, router]);

    return (
        <div className="min-h-screen bg-[#faf9f9] font-sans text-slate-800 pb-20">
            {/* Header */}
            <header className="bg-white sticky top-0 z-50 shadow-sm">
                <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
                    <button onClick={() => router.back()} className="p-2 rounded-full hover:bg-slate-100 transition-colors text-slate-700">
                        <ArrowLeft size={22} strokeWidth={2} />
                    </button>
                    <h1 className="text-base font-bold tracking-tight text-slate-900">Add Address</h1>
                    <div className="w-10"></div>
                </div>
            </header>

            <div className="max-w-md mx-auto px-4 pt-6">
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                    <AddressForm />
                </div>
            </div>
        </div>
    );
}
