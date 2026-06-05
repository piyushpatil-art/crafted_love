"use client";

import { useState } from "react";
import { Star, X, Loader2 } from "lucide-react";
import { useToast } from "@/app/context/ToastContext";

interface ReviewFormProps {
    productId: string;
    productName: string;
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export default function ReviewForm({
    productId,
    productName,
    isOpen,
    onClose,
    onSuccess,
}: ReviewFormProps) {
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const { addToast } = useToast();

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (!comment.trim()) {
            setError("Please enter a comment");
            return;
        }

        if (comment.length > 500) {
            setError("Comment must be 500 characters or less");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch("/api/reviews", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    productId,
                    rating,
                    comment: comment.trim(),
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || "Failed to submit review");
                return;
            }

            addToast("Review submitted successfully!");
            setComment("");
            setRating(5);
            onSuccess();
            onClose();
        } catch (err) {
            console.error("Error submitting review:", err);
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/30 backdrop-blur-sm z-999 transition-opacity"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="fixed inset-0 z-1000 flex items-end sm:items-center justify-center p-4">
                <div
                    className="bg-white rounded-3xl sm:rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="flex items-center justify-between p-5 border-b border-slate-100 sticky top-0 bg-white">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">Write a Review</h2>
                            <p className="text-xs text-slate-400 mt-0.5">{productName}</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="p-5 space-y-4">
                        {/* Rating */}
                        <div>
                            <label className="block text-xs font-bold text-slate-600 mb-3 uppercase tracking-wider">
                                Rating
                            </label>
                            <div className="flex gap-2">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        onClick={() => setRating(star)}
                                        className="transition-all hover:scale-110"
                                    >
                                        <Star
                                            size={32}
                                            className={
                                                star <= rating
                                                    ? "text-amber-400 fill-amber-400"
                                                    : "text-slate-200 fill-slate-200"
                                            }
                                        />
                                    </button>
                                ))}
                            </div>
                            <p className="text-xs text-slate-500 mt-2">
                                {["", "Poor", "Fair", "Good", "Very Good", "Excellent"][rating]}
                            </p>
                        </div>

                        {/* Comment */}
                        <div>
                            <label className="block text-xs font-bold text-slate-600 mb-2 uppercase tracking-wider">
                                Your Review
                            </label>
                            <textarea
                                value={comment}
                                onChange={(e) => {
                                    setComment(e.target.value);
                                    setError("");
                                }}
                                placeholder="Share your experience with this product..."
                                className="w-full p-3 rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:border-[#f15286] focus:ring-2 focus:ring-[#f15286]/20 outline-none transition-all resize-none font-medium"
                                rows={5}
                            />
                            <div className="flex justify-between mt-2">
                                <p className="text-xs text-slate-400">
                                    {comment.length}/500 characters
                                </p>
                                {comment.length >= 450 && (
                                    <p className="text-xs text-amber-600">Approaching limit</p>
                                )}
                            </div>
                        </div>

                        {/* Error */}
                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-3 py-2 flex items-center gap-2">
                                <div className="w-2 h-2 bg-red-600 rounded-full shrink-0" />
                                {error}
                            </div>
                        )}

                        {/* Buttons */}
                        <div className="flex gap-2 pt-2">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={loading}
                                className="flex-1 px-4 py-3 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 transition-colors disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 px-4 py-3 rounded-xl bg-[#f15286] text-white font-semibold hover:bg-[#d83f70] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 size={16} className="animate-spin" />
                                        Submitting...
                                    </>
                                ) : (
                                    "Submit Review"
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}
