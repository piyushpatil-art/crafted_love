"use client";

import { useCart } from "../context/CartContext";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import { useSession } from "next-auth/react";
import BackButton from "@/components/BackButton";
import {
    MapPin,
    Phone,
    User,
    ShieldCheck,
    CreditCard,
    ChevronRight,
    Loader2,
    Check
} from "lucide-react";
import { useToast } from "../context/ToastContext";

interface SavedAddress {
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

export default function CheckoutPage() {
    const router = useRouter();
    const { clearCart, items, subtotal, updateQty } = useCart();
    const { data: session } = useSession();
    const { addToast } = useToast();

    const [isProcessing, setIsProcessing] = useState(false);
    const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
    const [loadingAddresses, setLoadingAddresses] = useState(true);
    const [useNewAddress, setUseNewAddress] = useState(false);
    const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
    
    // Shipping Address Form State
    const [formData, setFormData] = useState({
        fullName: "",
        phone: "",
        addressLine: "",
        city: "",
        state: "",
        pinCode: "",
    });

    const shipping = 0; // free shipping
    const tax = parseFloat((subtotal * 0.07).toFixed(2));
    const total = subtotal + shipping + tax;

    // Fetch saved addresses
    useEffect(() => {
        if (session?.user?.email) {
            fetchAddresses();
        }
    }, [session]);

    const fetchAddresses = async () => {
        try {
            const res = await fetch("/api/user/addresses");
            const data = await res.json();
            
            if (res.ok && data.addresses) {
                setSavedAddresses(data.addresses);
                
                // Auto-select default address if exists
                const defaultAddr = data.addresses.find((addr: SavedAddress) => addr.isDefault);
                if (defaultAddr) {
                    setSelectedAddressId(defaultAddr._id);
                    setUseNewAddress(false);
                }
            }
        } catch (error) {
            console.error("Error fetching addresses:", error);
        } finally {
            setLoadingAddresses(false);
        }
    };

    useEffect(() => {
        if (session?.user?.name && !formData.fullName && useNewAddress) {
            setFormData(prev => ({ ...prev, fullName: session?.user?.name as string }));
        }
    }, [session, useNewAddress]);

    // Ensure the cart isn't empty on load
    useEffect(() => {
        if (items.length === 0) {
            router.replace("/cart");
        }
    }, [items, router]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSelectAddress = (addressId: string) => {
        setSelectedAddressId(addressId);
        setUseNewAddress(false);
    };

    const handleProceedToPayment = async (e: React.FormEvent) => {
        e.preventDefault();
        
        // Get the address data to use
        let addressToUse: SavedAddress | typeof formData | null = null;

        if (!useNewAddress && selectedAddressId) {
            addressToUse = savedAddresses.find(addr => addr._id === selectedAddressId) || null;
        } else if (useNewAddress) {
            if (!formData.fullName || !formData.phone || !formData.addressLine || !formData.city || !formData.pinCode) {
                addToast("Please fill all shipping details.", "error");
                return;
            }
            addressToUse = formData;
        }

        if (!addressToUse) {
            addToast("Please select or enter a delivery address.", "error");
            return;
        }

        setIsProcessing(true);

        try {
            // 1. Fetch Intent Data from our Server
            const intentRes = await fetch("/api/checkout/create-intent", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ amount: total }),
            });
            const intentData = await intentRes.json();
            
            if (!intentRes.ok) {
                addToast(intentData.error || "Failed to initialize payment", "error");
                setIsProcessing(false);
                throw new Error(intentData.error || "Failed to initialize payment");
            }

            // 2. Open Razorpay Gateway
            const options = {
                key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
                amount: intentData.amount,
                currency: intentData.currency,
                name: "Crafted Love",
                description: "Premium Jewelry Checkout",
                order_id: intentData.id,
                handler: async function (response: any) {
                    // 3. Verify Payment with our Server
                    try {
                        const verifyRes = await fetch("/api/checkout/verify", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                                cartItems: items,
                                shippingAddress: addressToUse,
                                totalAmount: total
                            }),
                        });
                        const verifyData = await verifyRes.json();
                        
                        if (verifyData.success) {
                            addToast("Payment successful! Order secured.");
                            clearCart();
                            router.push("/orders");
                        } else {
                            addToast("Payment verification failed! " + verifyData.error, "error");
                        }
                    } catch (err) {
                        console.error(err);
                        addToast("Network drop during verification!", "error");
                    } finally {
                        setIsProcessing(false);
                    }
                },
                prefill: {
                    name: 'fullName' in addressToUse ? addressToUse.fullName : formData.fullName,
                    contact: 'phone' in addressToUse ? addressToUse.phone : formData.phone,
                    email: session?.user?.email || "",
                },
                modal: {
                    ondismiss: function() {
                        setIsProcessing(false);
                    }
                },
                theme: {
                    color: "#f15286"
                }
            };

            const rzp = new (window as any).Razorpay(options);
            rzp.on('payment.failed', function (response: any){
                addToast("Payment Failed! " + response.error.description, "error");
                setIsProcessing(false);
            });
            rzp.open();

        } catch (error) {
            console.error(error);
            setIsProcessing(false);
            addToast("Error initializing checkout.", "error");
        }
    };

    if (items.length === 0) return null;

    return (
        <div className="min-h-screen bg-[#faf9f9] font-sans text-slate-800 pb-32">
            <Script src="https://checkout.razorpay.com/v1/checkout.js" />
            {/* Header */}
            <header className="bg-white sticky top-0 z-50 shadow-sm border-b border-slate-100">
                <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
                    <BackButton fallback="/cart" />
                    <div className="flex flex-col items-center">
                        <h1 className="text-base font-bold tracking-tight text-slate-900">Secure Checkout</h1>
                        <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Step 1 of 2</p>
                    </div>
                    <div className="text-[#10b981] p-2 bg-emerald-50 rounded-full shadow-sm">
                        <ShieldCheck size={20} strokeWidth={2} />
                    </div>
                </div>
            </header>

            <main className="max-w-md mx-auto px-4 pt-6">
                
                {/* Order Ledger Summary */}
                <div className="mb-6">
                    <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-3 px-1">Order Summary</h2>
                    <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 mb-3">
                        {/* Vertical items list with qty adjustments */}
                        <div className="flex flex-col gap-3 pb-4 mb-4 border-b border-slate-50">
                            {items.map((item) => (
                                <div key={item.id + item.finish} className="flex bg-[#fdfafb] border border-slate-100 rounded-xl p-2 gap-3 items-center">
                                    <div className="w-12 h-12 rounded-lg overflow-hidden relative flex-shrink-0">
                                        <Image src={item.image || "https://images.unsplash.com/photo-1611591437281-460bfbe1220a"} alt={item.name} fill className="object-cover" sizes="48px" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-bold text-slate-800 truncate">{item.name}</p>
                                        <p className="text-[10px] text-slate-400 font-medium">{item.finish}</p>
                                    </div>
                                    
                                    <div className="flex flex-col sm:flex-row items-center gap-2 pr-2">
                                        <span className="text-xs font-bold text-[#f15286]">₹{(item.price * item.quantity).toFixed(2)}</span>
                                        <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-full px-1 py-0.5 shadow-sm">
                                            <button type="button" onClick={() => updateQty(item.id, item.finish, -1)} className="w-5 h-5 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 font-bold leading-none">−</button>
                                            <span className="text-[10px] font-bold text-slate-800 min-w-[12px] text-center">{item.quantity}</span>
                                            <button type="button" onClick={() => updateQty(item.id, item.finish, 1)} className="w-5 h-5 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 font-bold leading-none">+</button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Price breakdown */}
                        <div className="flex flex-col gap-2.5">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-500">Subtotal</span>
                                <span className="text-sm font-bold text-slate-800">₹{subtotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-500">Shipping</span>
                                <span className="text-sm font-bold text-emerald-500">Free</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-slate-500">Taxes</span>
                                <span className="text-sm font-bold text-slate-800">₹{tax.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Shipping Details Form */}
                <form id="checkout-form" onSubmit={handleProceedToPayment}>
                    <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-3 px-1 mt-6">Delivery Address</h2>
                    
                    {/* Saved Addresses Section */}
                    {!loadingAddresses && savedAddresses.length > 0 && (
                        <div className="mb-4 space-y-2">
                            {savedAddresses.map((addr) => (
                                <button
                                    key={addr._id}
                                    type="button"
                                    onClick={() => handleSelectAddress(addr._id)}
                                    className={`w-full text-left p-4 rounded-2xl border-2 transition-all ${
                                        selectedAddressId === addr._id && !useNewAddress
                                            ? "border-[#f15286] bg-[#fdf7f8]"
                                            : "border-slate-100 bg-white hover:border-slate-200"
                                    }`}
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <p className="font-bold text-slate-900 text-sm">{addr.fullName}</p>
                                                {addr.isDefault && (
                                                    <span className="text-[10px] bg-[#f15286] text-white font-bold px-2 py-0.5 rounded-full">DEFAULT</span>
                                                )}
                                            </div>
                                            <p className="text-xs text-slate-600 mb-1">{addr.phone}</p>
                                            <p className="text-xs text-slate-600">{addr.addressLine1}</p>
                                            {addr.addressLine2 && (
                                                <p className="text-xs text-slate-600">{addr.addressLine2}</p>
                                            )}
                                            <p className="text-xs text-slate-600">
                                                {addr.city}, {addr.state} {addr.pincode}
                                            </p>
                                        </div>
                                        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                                            selectedAddressId === addr._id && !useNewAddress
                                                ? "border-[#f15286] bg-[#f15286]"
                                                : "border-slate-300"
                                        }`}>
                                            {selectedAddressId === addr._id && !useNewAddress && (
                                                <Check size={14} className="text-white" strokeWidth={3} />
                                            )}
                                        </div>
                                    </div>
                                </button>
                            ))}

                            {/* Divider */}
                            <div className="flex items-center gap-3 my-4">
                                <div className="flex-1 h-px bg-slate-200"></div>
                                <span className="text-xs text-slate-400 font-medium">OR</span>
                                <div className="flex-1 h-px bg-slate-200"></div>
                            </div>

                            {/* Use New Address Toggle */}
                            <button
                                type="button"
                                onClick={() => setUseNewAddress(true)}
                                className={`w-full text-left p-4 rounded-2xl border-2 transition-all ${
                                    useNewAddress
                                        ? "border-[#f15286] bg-[#fdf7f8]"
                                        : "border-slate-100 bg-white hover:border-slate-200"
                                }`}
                            >
                                <div className="flex items-center justify-between">
                                    <p className="font-bold text-slate-900 text-sm">Enter New Address</p>
                                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                                        useNewAddress
                                            ? "border-[#f15286] bg-[#f15286]"
                                            : "border-slate-300"
                                    }`}>
                                        {useNewAddress && (
                                            <Check size={14} className="text-white" strokeWidth={3} />
                                        )}
                                    </div>
                                </div>
                            </button>
                        </div>
                    )}
                    
                    {/* Address Form (shown when using new address or no saved addresses) */}
                    {(useNewAddress || loadingAddresses || savedAddresses.length === 0) && (
                        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-4">
                            {/* Name */}
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Full Name</label>
                                <div className="relative">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input 
                                        type="text" 
                                        name="fullName"
                                        required={useNewAddress || savedAddresses.length === 0}
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        className="w-full bg-[#fdfafb] border border-slate-100 rounded-2xl py-3.5 pl-11 pr-4 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#f15286]/20 focus:border-[#f15286] transition-all"
                                        placeholder="Enter your name"
                                    />
                                </div>
                            </div>

                            {/* Phone */}
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Phone Number</label>
                                <div className="relative">
                                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input 
                                        type="tel" 
                                        name="phone"
                                        required={useNewAddress || savedAddresses.length === 0}
                                    value={formData.phone}
                                    onChange={handleChange}
                                    className="w-full bg-[#fdfafb] border border-slate-100 rounded-2xl py-3.5 pl-11 pr-4 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#f15286]/20 focus:border-[#f15286] transition-all"
                                    placeholder="e.g. +91 98765 43210"
                                />
                            </div>
                        </div>

                        {/* Address */}
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Delivery Address</label>
                            <div className="relative">
                                <MapPin className="absolute left-4 top-[18px] text-slate-400" size={18} />
                                <input 
                                    type="text" 
                                    name="addressLine"
                                    required
                                    value={formData.addressLine}
                                    onChange={handleChange}
                                    className="w-full bg-[#fdfafb] border border-slate-100 rounded-2xl py-3.5 pl-11 pr-4 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#f15286]/20 focus:border-[#f15286] transition-all"
                                    placeholder="House No., Building Name, Street"
                                />
                            </div>
                        </div>

                        {/* City & PIN */}
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">City</label>
                                <input 
                                    type="text" 
                                    name="city"
                                    required
                                    value={formData.city}
                                    onChange={handleChange}
                                    className="w-full bg-[#fdfafb] border border-slate-100 rounded-2xl py-3.5 px-4 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#f15286]/20 focus:border-[#f15286] transition-all"
                                    placeholder="City"
                                />
                            </div>
                            <div>
                                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Pin Code</label>
                                <input 
                                    type="text" 
                                    name="pinCode"
                                    required
                                    value={formData.pinCode}
                                    onChange={handleChange}
                                    className="w-full bg-[#fdfafb] border border-slate-100 rounded-2xl py-3.5 px-4 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#f15286]/20 focus:border-[#f15286] transition-all tracking-wider"
                                    placeholder="000000"
                                />
                            </div>
                        </div>

                        {/* State */}
                         <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1">State / Province</label>
                            <input 
                                type="text" 
                                name="state"
                                required
                                value={formData.state}
                                onChange={handleChange}
                                className="w-full bg-[#fdfafb] border border-slate-100 rounded-2xl py-3.5 px-4 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#f15286]/20 focus:border-[#f15286] transition-all"
                                placeholder="State"
                            />
                        </div>

                    </div>
                    )}
                </form>

            </main>

            {/* Sticky Execution Bar */}
            <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-100 shadow-[0_-8px_30px_rgba(0,0,0,0.04)] px-4 py-5 z-50">
                <div className="max-w-md mx-auto flex items-center justify-between gap-4">
                    <div className="flex flex-col">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Total to Pay</span>
                        <div className="flex items-end gap-1">
                            <span className="text-xl font-black text-slate-900">₹{total.toFixed(2)}</span>
                        </div>
                    </div>
                    
                    <button
                        type="submit"
                        form="checkout-form"
                        disabled={isProcessing}
                        className="flex-1 bg-slate-900 text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-xl shadow-slate-900/20 hover:shadow-2xl hover:bg-slate-800 hover:-translate-y-0.5 flex items-center justify-center gap-2 disabled:opacity-75 disabled:cursor-not-allowed"
                    >
                        {isProcessing ? (
                            <>
                                <Loader2 size={20} className="animate-spin text-[#f15286]" />
                                <span className="text-sm">Securing...</span>
                            </>
                        ) : (
                            <>
                                <CreditCard size={20} className="text-[#f15286]" />
                                <span className="text-sm">Proceed to Pay</span>
                            </>
                        )}
                    </button>
                </div>
            </div>

            <style jsx global>{`
                .hide-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                .hide-scrollbar {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}</style>
        </div>
    );
}
