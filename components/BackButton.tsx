"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export default function BackButton({ fallback = "/" }: { fallback?: string }) {
    const router = useRouter();

    const handleBack = () => {
        // Automatically pop the URL history stack safely
        router.back();
    };

    return (
        <button onClick={handleBack} className="p-2 -ml-2 rounded-full hover:bg-slate-100 transition-colors text-slate-700">
            <ArrowLeft size={22} strokeWidth={2} />
        </button>
    );
}
