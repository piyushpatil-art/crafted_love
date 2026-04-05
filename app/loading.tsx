export default function Loading() {
    return (
        <div className="min-h-screen bg-[#faf9f9] flex items-center justify-center fixed inset-0 z-[100]">
            <div className="flex flex-col items-center gap-4">
                <div className="w-12 h-12 border-4 border-[#fdebf0] border-t-[#f15286] rounded-full animate-spin shadow-sm"></div>
                <p className="text-xs font-bold text-slate-400 tracking-[0.2em] uppercase animate-pulse">
                    Crafting Love...
                </p>
            </div>
        </div>
    );
}
