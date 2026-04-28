"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import BackButton from "@/components/BackButton";
import { ImagePlus, PackageSearch, Tag, Save, Loader2, Info } from "lucide-react";
import { useToast } from "@/app/context/ToastContext";

export default function AddProductPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const { addToast } = useToast();

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        category: "",
        price: "",
        stock: "",
        description: "",
        imageFile: null as File | null,
        isFeaturedHero: false,
    });

    if (status === "unauthenticated") {
        router.replace("/");
        return null;
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFormData({ ...formData, imageFile: e.target.files[0] });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!formData.imageFile) {
            addToast("Please upload an image first!");
            return;
        }

        setIsSubmitting(true);

        try {
            // 1. Upload to Cloudinary
            const uploadData = new FormData();
            uploadData.append("file", formData.imageFile);
            uploadData.append("upload_preset", "crafted-love");

            const uploadRes = await fetch("https://api.cloudinary.com/v1_1/dlq5v9jhz/image/upload", {
                method: "POST",
                body: uploadData,
            });

            if (!uploadRes.ok) {
                throw new Error("Failed to upload image to Cloudinary");
            }

            const uploadJson = await uploadRes.json();
            const imageUrl = uploadJson.secure_url;

            // 2. Submit to our MongoDB Database
            const dbRes = await fetch("/api/products", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: formData.name,
                    price: formData.price,
                    stock: formData.stock,
                    category: formData.category,
                    description: formData.description,
                    images: [imageUrl],
                    isFeaturedHero: formData.isFeaturedHero,
                }),
            });

            if (!dbRes.ok) {
                throw new Error("Failed to save product to database");
            }

            addToast("✅ Product published successfully!");
            
            // Redirect back to Admin Dashboard after short delay
            setTimeout(() => router.push("/admin"), 1000);
            
        } catch (error: any) {
            console.error(error);
            addToast("Error publishing product ❌");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#faf9f9] font-sans text-slate-800 pb-20">
            {/* Header */}
            <header className="bg-white sticky top-0 z-50 shadow-sm border-b border-slate-100">
                <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
                    <BackButton fallback="/admin" />
                    <h1 className="text-base font-bold tracking-tight text-slate-900">
                        New Product
                    </h1>
                    <div className="text-slate-400 w-10">
                        {/* Empty spacer for flex layout balance */}
                    </div>
                </div>
            </header>

            <main className="max-w-md mx-auto px-5 pt-6">
                <div className="mb-6">
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight leading-tight">Add Listing</h2>
                    <p className="text-sm text-slate-400 mt-1">Publish a new piece of jewelry to the store.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    
                    {/* Image Upload Area */}
                    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center relative overflow-hidden">
                        <input 
                            type="file" 
                            accept="image/*" 
                            onChange={handleFileChange}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        />
                        {formData.imageFile ? (
                            <div className="w-full aspect-square rounded-xl overflow-hidden relative">
                                <img 
                                    src={URL.createObjectURL(formData.imageFile)} 
                                    alt="Preview" 
                                    className="w-full h-full object-cover" 
                                />
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                    <p className="text-white font-bold">Tap to change</p>
                                </div>
                            </div>
                        ) : (
                            <div className="py-8 flex flex-col items-center">
                                <div className="w-16 h-16 bg-[#fdebf0] rounded-full flex items-center justify-center text-[#f15286] mb-4">
                                    <ImagePlus size={28} strokeWidth={1.5} />
                                </div>
                                <h3 className="text-sm font-bold text-slate-800">Upload Product Photo</h3>
                                <p className="text-xs text-slate-400 mt-1 px-4">Square images (1:1) look best on the storefront.</p>
                            </div>
                        )}
                    </div>

                    {/* Form Fields */}
                    <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Product Name</label>
                            <div className="relative">
                                <PackageSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input 
                                    type="text" 
                                    name="name"
                                    required
                                    value={formData.name}
                                    onChange={handleChange}
                                    className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3 pl-10 pr-4 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#f15286]/20 focus:border-[#f15286]"
                                    placeholder="e.g. Sapphire Bloom Ring"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Price (₹)</label>
                                <div className="relative">
                                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input 
                                        type="number" 
                                        name="price"
                                        required
                                        min="0"
                                        step="0.01"
                                        value={formData.price}
                                        onChange={handleChange}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3 pl-10 pr-4 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#f15286]/20 focus:border-[#f15286]"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Stock Qty</label>
                                <input 
                                    type="number" 
                                    name="stock"
                                    required
                                    min="0"
                                    value={formData.stock}
                                    onChange={handleChange}
                                    className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3 px-4 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#f15286]/20 focus:border-[#f15286]"
                                    placeholder="10"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Category</label>
                            <select
                                name="category"
                                required
                                value={formData.category}
                                onChange={handleChange}
                                className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3 px-4 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#f15286]/20 focus:border-[#f15286] appearance-none"
                            >
                                <option value="" disabled>Select a category...</option>
                                <option value="Necklace">Necklace</option>
                                <option value="Ring">Ring</option>
                                <option value="Earrings">Earrings</option>
                                <option value="Bracelet">Bracelet</option>
                                <option value="Designer">Designer Collection</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Description</label>
                            <textarea 
                                name="description"
                                required
                                rows={4}
                                value={formData.description}
                                onChange={handleChange}
                                className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3 px-4 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#f15286]/20 focus:border-[#f15286]"
                                placeholder="Describe the materials, inspiration, and craftsmanship..."
                            />
                        </div>

                        <div>
                            <label className="flex items-center gap-3 p-4 border border-slate-100 rounded-xl bg-slate-50 cursor-pointer hover:bg-slate-100 transition-colors">
                                <input 
                                    type="checkbox" 
                                    name="isFeaturedHero"
                                    checked={formData.isFeaturedHero}
                                    onChange={(e) => setFormData({ ...formData, isFeaturedHero: e.target.checked })}
                                    className="w-5 h-5 rounded text-[#f15286] focus:ring-[#f15286] border-slate-300 pointer-events-auto"
                                />
                                <div>
                                    <p className="text-sm font-bold text-slate-800">Feature in Hero Section</p>
                                    <p className="text-xs text-slate-500">Showcase this piece at the very top of the homepage.</p>
                                </div>
                            </label>
                        </div>
                    </div>

                    {/* Disclaimer */}
                    <div className="bg-blue-50/50 p-4 rounded-2xl flex gap-3 items-start border border-blue-100/50">
                        <Info size={18} className="text-blue-500 flex-shrink-0 mt-0.5" />
                        <p className="text-xs text-blue-800 font-medium leading-relaxed">
                            Images will be optimized entirely by Cloudinary upon submission to ensure fast loading on mobile devices.
                        </p>
                    </div>

                    <button 
                        type="submit" 
                        disabled={isSubmitting}
                        className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5 disabled:opacity-75 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? (
                            <Loader2 size={20} className="animate-spin text-[#f15286]" />
                        ) : (
                            <Save size={20} className="text-[#f15286]" />
                        )}
                        Publish Product
                    </button>
                    <div className="h-6" />
                </form>
            </main>
        </div>
    );
}
