"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { useToast } from "@/app/context/ToastContext";

interface AddressFormProps {
    addressId?: string;
    initialData?: {
        fullName: string;
        phone: string;
        addressLine1: string;
        addressLine2?: string;
        city: string;
        state: string;
        pincode: string;
        country: string;
        isDefault: boolean;
    };
    isEditing?: boolean;
}

export default function AddressForm({
    addressId,
    initialData,
    isEditing = false,
}: AddressFormProps) {
    const router = useRouter();
    const { addToast } = useToast();
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        fullName: initialData?.fullName || "",
        phone: initialData?.phone || "",
        addressLine1: initialData?.addressLine1 || "",
        addressLine2: initialData?.addressLine2 || "",
        city: initialData?.city || "",
        state: initialData?.state || "",
        pincode: initialData?.pincode || "",
        country: initialData?.country || "India",
        isDefault: initialData?.isDefault || false,
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData({
            ...formData,
            [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validation
        if (
            !formData.fullName ||
            !formData.phone ||
            !formData.addressLine1 ||
            !formData.city ||
            !formData.state ||
            !formData.pincode
        ) {
            addToast("Please fill all required fields", "error");
            return;
        }

        setLoading(true);

        try {
            const url = isEditing
                ? `/api/user/addresses/${addressId}`
                : "/api/user/addresses";
            const method = isEditing ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            const data = await res.json();

            if (!res.ok) {
                addToast(data.error || "Failed to save address", "error");
                return;
            }

            addToast(data.message || "Address saved successfully");
            router.push("/addresses");
        } catch (error) {
            console.error("Error:", error);
            addToast("Something went wrong", "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            {/* Full Name */}
            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-[0.1em] mb-2">
                    Full Name *
                </label>
                <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#f15286] focus:border-transparent transition-all"
                    required
                />
            </div>

            {/* Phone */}
            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-[0.1em] mb-2">
                    Phone Number *
                </label>
                <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#f15286] focus:border-transparent transition-all"
                    required
                />
            </div>

            {/* Address Line 1 */}
            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-[0.1em] mb-2">
                    Address Line 1 *
                </label>
                <input
                    type="text"
                    name="addressLine1"
                    value={formData.addressLine1}
                    onChange={handleChange}
                    placeholder="Enter address"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#f15286] focus:border-transparent transition-all"
                    required
                />
            </div>

            {/* Address Line 2 */}
            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-[0.1em] mb-2">
                    Address Line 2
                </label>
                <input
                    type="text"
                    name="addressLine2"
                    value={formData.addressLine2}
                    onChange={handleChange}
                    placeholder="Apartment, building, etc. (optional)"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#f15286] focus:border-transparent transition-all"
                />
            </div>

            {/* City */}
            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-[0.1em] mb-2">
                    City *
                </label>
                <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="Enter city"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#f15286] focus:border-transparent transition-all"
                    required
                />
            </div>

            {/* State */}
            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-[0.1em] mb-2">
                    State *
                </label>
                <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    placeholder="Enter state"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#f15286] focus:border-transparent transition-all"
                    required
                />
            </div>

            {/* Pincode */}
            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-[0.1em] mb-2">
                    Pincode *
                </label>
                <input
                    type="text"
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleChange}
                    placeholder="Enter pincode"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#f15286] focus:border-transparent transition-all"
                    required
                />
            </div>

            {/* Country */}
            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-[0.1em] mb-2">
                    Country
                </label>
                <select
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#f15286] focus:border-transparent transition-all bg-white"
                >
                    <option value="India">India</option>
                    <option value="USA">USA</option>
                    <option value="UK">UK</option>
                    <option value="Canada">Canada</option>
                    <option value="Australia">Australia</option>
                    <option value="Other">Other</option>
                </select>
            </div>

            {/* Set as Default */}
            <div className="flex items-center gap-3 p-4 bg-[#fdebf0] rounded-xl">
                <input
                    type="checkbox"
                    name="isDefault"
                    checked={formData.isDefault}
                    onChange={handleChange}
                    id="isDefault"
                    className="w-5 h-5 rounded cursor-pointer accent-[#f15286]"
                />
                <label htmlFor="isDefault" className="flex-1 text-sm font-semibold text-slate-800 cursor-pointer">
                    Set as default address
                </label>
            </div>

            {/* Submit Button */}
            <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#f15286] text-white font-bold py-3 rounded-xl hover:bg-[#d83f70] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
            >
                {loading
                    ? "Saving..."
                    : isEditing
                    ? "Update Address"
                    : "Add Address"}
            </button>

            {/* Cancel Button */}
            <button
                type="button"
                onClick={() => router.back()}
                className="w-full text-slate-600 font-semibold py-3 rounded-xl hover:bg-slate-100 transition-all"
            >
                Cancel
            </button>
        </form>
    );
}
