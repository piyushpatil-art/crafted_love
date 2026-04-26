import { auth } from "@/auth";
import { redirect } from "next/navigation";
import dbConnect from "@/lib/mongodb";
import Product from "@/models/Product";
import Order from "@/models/Order";
import Link from "next/link";
import { PackagePlus, BarChart3, Box, ArrowLeft, ArrowRight, Settings } from "lucide-react";
import BackButton from "@/components/BackButton";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
    const session = await auth();
    // Safety check fallback (Middleware should already handle this)
    if (!session?.user || (session.user as any).role !== "admin") {
        redirect("/");
    }

    await dbConnect();

    // Fetch quick stats
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();
    
    // Sum revenue from delivered/processing orders
    const orders = await Order.find({ status: { $ne: "Cancelled" } });
    const revenue = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);

    return (
        <div className="min-h-screen bg-[#faf9f9] font-sans text-slate-800 pb-20">
            {/* Header */}
            <header className="bg-slate-900 sticky top-0 z-50 shadow-md border-b border-slate-800 text-white">
                <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
                    <BackButton />
                    <h1 className="text-base font-bold tracking-tight">
                        Admin Portal
                    </h1>
                    <button className="p-2 rounded-full hover:bg-slate-800 transition-colors">
                        <Settings size={20} strokeWidth={1.8} />
                    </button>
                </div>
            </header>

            <main className="max-w-md mx-auto px-4 pt-6">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-black text-slate-900 tracking-tight leading-tight">Welcome, {session.user.name?.split(" ")[0]}</h2>
                        <p className="text-slate-500 text-xs font-medium uppercase tracking-widest mt-1 mt-1">Store Overview</p>
                    </div>
                    <div className="w-12 h-12 bg-[#fdebf0] rounded-2xl flex items-center justify-center text-[#f15286]">
                        <BarChart3 size={24} strokeWidth={2} />
                    </div>
                </div>

                {/* Stat Grid */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                    <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-center">
                        <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-2">Total Revenue</p>
                        <p className="text-xl font-bold text-emerald-500">₹{revenue.toLocaleString()}</p>
                    </div>
                    <div className="space-y-3">
                        <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-center flex-1">
                            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Products</p>
                            <p className="text-lg font-black text-slate-800">{totalProducts}</p>
                        </div>
                        <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-center flex-1">
                            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Orders</p>
                            <p className="text-lg font-black text-slate-800">{totalOrders}</p>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <section className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 mb-6">
                    <h3 className="text-sm font-extrabold text-slate-800 mb-4 uppercase tracking-wider">Quick Actions</h3>
                    
                    <Link href="/admin/add-product" className="flex items-center justify-between bg-slate-900 text-white p-4 rounded-2xl group hover:bg-slate-800 transition-colors mb-3">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                                <PackagePlus size={20} strokeWidth={2} />
                            </div>
                            <div>
                                <p className="font-bold text-sm">Add New Product</p>
                                <p className="text-[10px] text-slate-400">Expand your store catalog</p>
                            </div>
                        </div>
                        <ArrowRight size={20} className="text-slate-400 group-hover:text-white transition-colors" />
                    </Link>

                    <Link href="/admin/manage" className="flex items-center justify-between border border-slate-200 p-4 rounded-2xl group hover:bg-slate-50 transition-colors">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-[#fdebf0] flex items-center justify-center text-[#f15286]">
                                <Box size={20} strokeWidth={2} />
                            </div>
                            <div>
                                <p className="font-bold text-sm text-slate-800">Manage Inventory</p>
                                <p className="text-[10px] text-slate-500">Edit products and stock</p>
                            </div>
                        </div>
                        <ArrowRight size={20} className="text-slate-300 group-hover:text-[#f15286] transition-colors" />
                    </Link>
                </section>
            </main>
        </div>
    );
}
