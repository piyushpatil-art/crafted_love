import { auth } from "@/auth";
import { redirect } from "next/navigation";
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";
import Link from "next/link";
import { PackagePlus, ShoppingBag, ChevronRight } from "lucide-react";
import Image from "next/image";
import BackButton from "../../components/BackButton";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
    const session = await auth();
    if (!session?.user) {
        redirect("/login?callbackUrl=/orders");
    }

    await dbConnect();
    
    // Fetch orders for the logged-in user
    // We populate the product details to get names and images
    const rawOrders = await Order.find({ userId: session.user.id })
        .sort({ createdAt: -1 })
        .populate("items.product");
    
    const orders = JSON.parse(JSON.stringify(rawOrders));

    return (
        <div className="min-h-screen bg-[#faf9f9] font-sans text-slate-800 pb-20">
            {/* Header */}
            <header className="bg-white sticky top-0 z-50 shadow-sm border-b border-slate-100">
                <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
                    <BackButton />
                    <h1 className="text-base font-bold tracking-tight text-slate-900">
                        Order History
                    </h1>
                    <div className="w-10"></div> {/* Spacer to center title */}
                </div>
            </header>

            <main className="max-w-md mx-auto px-4 pt-6">
                {orders.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <div className="w-24 h-24 bg-[#fdebf0] rounded-full flex items-center justify-center mb-6 shadow-inner">
                            <PackagePlus size={40} className="text-[#f15286]" strokeWidth={1.5} />
                        </div>
                        <h2 className="text-2xl font-black text-slate-900 mb-3">No Orders Yet</h2>
                        <p className="text-slate-500 text-sm mb-8 leading-relaxed max-w-[240px]">
                            Looks like you haven't made your first purchase. Discover our handcrafted collection today!
                        </p>
                        <Link
                            href="/"
                            className="bg-[#f15286] text-white font-bold px-8 py-3.5 rounded-full hover:bg-[#d83f70] transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 flex items-center gap-2"
                        >
                            <ShoppingBag size={18} strokeWidth={2.5} />
                            Start Shopping
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {orders.map((order: any) => (
                            <div key={order._id} className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
                                <div className="flex items-center justify-between mb-4 border-b border-slate-50 pb-3">
                                    <div>
                                        <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400 mb-0.5">
                                            Order #{order._id.substring(order._id.length - 8).toUpperCase()}
                                        </p>
                                        <p className="text-xs font-semibold text-slate-600">
                                            {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                        </p>
                                    </div>
                                    <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                        order.status === 'Delivered' ? 'bg-emerald-50 text-emerald-600' :
                                        order.status === 'Processing' ? 'bg-amber-50 text-amber-600' :
                                        'bg-blue-50 text-blue-600'
                                    }`}>
                                        {order.status || "Processing"}
                                    </div>
                                </div>

                                <div className="space-y-3 mb-4">
                                    {order.items.map((item: any, idx: number) => (
                                        <div key={idx} className="flex gap-3 items-center">
                                            <div className="w-14 h-14 rounded-xl bg-slate-100 overflow-hidden relative border border-slate-50">
                                                <Image 
                                                    src={item.product?.images?.[0] || "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=200&auto=format&fit=crop"} 
                                                    alt="Product Image"
                                                    fill
                                                    className="object-cover"
                                                />
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-bold text-sm text-slate-800 line-clamp-1">
                                                    {item.product?.name || "Premium Jewelry"}
                                                </h4>
                                                <p className="text-xs text-slate-400 mt-0.5">Qty: {item.quantity}</p>
                                            </div>
                                            <p className="font-bold text-slate-900 text-sm">
                                                ₹{(item.price * item.quantity).toFixed(2)}
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                <div className="flex items-center justify-between border-t border-slate-50 pt-4 mt-2">
                                    <span className="text-sm font-semibold text-slate-500">Total Amount</span>
                                    <span className="text-lg font-black text-[#f15286]">₹{(order.totalAmount || 0).toFixed(2)}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
