"use client";

import { useRef, useState } from "react";
import { Upload, Loader2, X } from "lucide-react";
import { useToast } from "@/app/context/ToastContext";

interface ProfilePhotoUploadProps {
    onClose: () => void;
    onSuccess: () => void;
}

declare global {
    interface Window {
        cloudinary: any;
    }
}

export default function ProfilePhotoUploadModal({
    onClose,
    onSuccess,
}: ProfilePhotoUploadProps) {
    const { addToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [preview, setPreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Use the same Cloudinary config as product uploads
    const CLOUDINARY_URL = "https://api.cloudinary.com/v1_1/dlq5v9jhz/image/upload";
    const UPLOAD_PRESET = "crafted-love";

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            addToast("Only JPG, PNG, and WEBP files are supported", "error");
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            addToast("Image must be smaller than 5MB", "error");
            return;
        }

        // Create preview
        const reader = new FileReader();
        reader.onload = (e) => {
            setPreview(e.target?.result as string);
        };
        reader.readAsDataURL(file);
    };

    const handleUpload = async () => {
        if (!preview) {
            addToast("Please select an image", "error");
            return;
        }

        setLoading(true);

        try {
            // Get the file from the input
            const file = fileInputRef.current?.files?.[0];
            if (!file) {
                addToast("No file selected", "error");
                return;
            }

            // Create FormData for Cloudinary
            const formData = new FormData();
            formData.append("file", file);
            formData.append("upload_preset", UPLOAD_PRESET);

            // Upload to Cloudinary
            const cloudinaryRes = await fetch(CLOUDINARY_URL, {
                method: "POST",
                body: formData,
            });

            if (!cloudinaryRes.ok) {
                throw new Error("Upload to Cloudinary failed");
            }

            const cloudinaryData = await cloudinaryRes.json();
            const imageUrl = cloudinaryData.secure_url;

            // Save to database
            const dbRes = await fetch("/api/user/upload-photo", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ imageUrl }),
            });

            const dbData = await dbRes.json();

            if (!dbRes.ok) {
                throw new Error(dbData.error || "Failed to save photo");
            }

            addToast(dbData.message || "Photo uploaded successfully");
            
            // Refresh session to get updated profileImage
            if (typeof window !== 'undefined') {
                const { useSession } = await import('next-auth/react');
                // Note: session update is handled by onSuccess callback in parent
            }
            
            onSuccess();
            onClose();
        } catch (error) {
            console.error("Upload error:", error);
            addToast(
                error instanceof Error ? error.message : "Upload failed",
                "error"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end">
            <div className="w-full max-w-md bg-white rounded-t-3xl p-6 animate-in slide-in-from-bottom">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-bold text-slate-900">
                        Upload Photo
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                    >
                        <X size={20} className="text-slate-500" />
                    </button>
                </div>

                {/* Preview or Upload Area */}
                <div className="mb-6">
                    {preview ? (
                        <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-slate-100">
                            <img
                                src={preview}
                                alt="Preview"
                                className="w-full h-full object-cover"
                            />
                        </div>
                    ) : (
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full aspect-square rounded-2xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center gap-3 hover:border-[#f15286] hover:bg-[#fdf7f8] transition-all"
                        >
                            <Upload size={40} className="text-slate-400" />
                            <div className="text-center">
                                <p className="font-semibold text-slate-700">
                                    Click to upload
                                </p>
                                <p className="text-xs text-slate-500 mt-1">
                                    JPG, PNG, WEBP (Max 5MB)
                                </p>
                            </div>
                        </button>
                    )}
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileSelect}
                        className="hidden"
                    />
                </div>

                {/* Change Button (if preview exists) */}
                {preview && (
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full text-slate-600 font-semibold py-2 rounded-xl hover:bg-slate-100 transition-all mb-3"
                    >
                        Choose Another
                    </button>
                )}

                {/* Upload Button */}
                <button
                    onClick={handleUpload}
                    disabled={!preview || loading}
                    className="w-full bg-[#f15286] text-white font-bold py-3 rounded-xl hover:bg-[#d83f70] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                >
                    {loading ? (
                        <>
                            <Loader2 size={18} className="animate-spin" />
                            Uploading...
                        </>
                    ) : (
                        <>
                            <Upload size={18} />
                            Upload Photo
                        </>
                    )}
                </button>

                {/* Cancel Button */}
                <button
                    onClick={onClose}
                    className="w-full text-slate-600 font-semibold py-3 rounded-xl hover:bg-slate-100 transition-all mt-2"
                >
                    Cancel
                </button>
            </div>
        </div>
    );
}
