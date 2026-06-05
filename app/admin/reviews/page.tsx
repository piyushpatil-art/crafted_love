"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Search, Star, Eye, EyeOff, Trash2, X, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import AdminPageLayout from "@/components/AdminPageLayout";
import { useToast } from "@/app/context/ToastContext";

interface Review {
    _id: string;
    productId: string;
    productName: string;
    productSlug: string;
    productImage: string;
    productPrice: number;
    userId: string;
    customerName: string;
    customerEmail: string;
    customerImage: string;
    rating: number;
    comment: string;
    visibility: "visible" | "hidden";
    createdAt: string;
}

function StarRating({ rating, size = 14 }: { rating: number; size?: number }) {
    return (
        <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((s) => (
                <Star
                    key={s}
                    size={size}
                    className={s <= rating ? "text-amber-400 fill-amber-400" : "text-slate-200 fill-slate-200"}
                />
            ))}
        </div>
    );
}

export default function AdminReviewsPage() {
    const router = useRouter();
    const { addToast } = useToast();

    const [reviews, setReviews] = useState<Review[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    // Filters and search
    const [search, setSearch] = useState("");
    const [ratingFilter, setRatingFilter] = useState<number | "">("");
    const [visibilityFilter, setVisibilityFilter] = useState<"" | "visible" | "hidden">("");

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    // Modal state
    const [selectedReview, setSelectedReview] = useState<Review | null>(null);

    // Fetch reviews on mount and when filters change
    useEffect(() => {
        fetchReviews();
    }, [search, ratingFilter, visibilityFilter]);

    const fetchReviews = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (search) params.append("search", search);
            if (ratingFilter) params.append("rating", String(ratingFilter));
            if (visibilityFilter) params.append("visibility", visibilityFilter);

            const response = await fetch(`/api/admin/reviews?${params}`);
            const data = await response.json();

            if (response.ok) {
                setReviews(data.reviews);
                setCurrentPage(1);
            } else {
                addToast(data.error || "Failed to load reviews");
            }
        } catch (error) {
            console.error("Error fetching reviews:", error);
            addToast("Error loading reviews");
        } finally {
            setLoading(false);
        }
    };

    const handleToggleVisibility = async (reviewId: string, currentVisibility: string) => {
        setActionLoading(reviewId);
        try {
            const newVisibility = currentVisibility === "visible" ? "hidden" : "visible";
            const response = await fetch(`/api/admin/reviews/${reviewId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ visibility: newVisibility }),
            });

            if (response.ok) {
                setReviews(reviews.map(r => 
                    r._id === reviewId ? { ...r, visibility: newVisibility } : r
                ));
                if (selectedReview?._id === reviewId) {
                    setSelectedReview({ ...selectedReview, visibility: newVisibility });
                }
                addToast(newVisibility === "visible" ? "Review unhidden" : "Review hidden");
            } else {
                const data = await response.json();
                addToast(data.error || "Failed to update review");
            }
        } catch (error) {
            console.error("Error updating review:", error);
            addToast("Error updating review");
        } finally {
            setActionLoading(null);
        }
    };

    const handleDeleteReview = async (reviewId: string) => {
        if (!confirm("Are you sure you want to delete this review?")) return;

        setActionLoading(reviewId);
        try {
            const response = await fetch(`/api/admin/reviews/${reviewId}`, {
                method: "DELETE",
            });

            if (response.ok) {
                setReviews(reviews.filter(r => r._id !== reviewId));
                if (selectedReview?._id === reviewId) {
                    setSelectedReview(null);
                }
                addToast("Review deleted successfully");
            } else {
                const data = await response.json();
                addToast(data.error || "Failed to delete review");
            }
        } catch (error) {
            console.error("Error deleting review:", error);
            addToast("Error deleting review");
        } finally {
            setActionLoading(null);
        }
    };

    // Pagination
    const paginatedReviews = reviews.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );
    const totalPages = Math.ceil(reviews.length / itemsPerPage);

    return (
        <AdminPageLayout>
            <div className="space-y-6">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-black text-slate-900 mb-2">Reviews & Ratings</h1>
                    <p className="text-slate-500">Manage customer reviews and ratings</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-4 gap-4">
                    <div className="bg-white rounded-2xl p-4 border border-slate-100">
                        <p className="text-sm text-slate-500 font-medium mb-1">Total Reviews</p>
                        <p className="text-3xl font-black text-slate-900">{reviews.length}</p>
                    </div>
                    <div className="bg-white rounded-2xl p-4 border border-slate-100">
                        <p className="text-sm text-slate-500 font-medium mb-1">Average Rating</p>
                        <p className="text-3xl font-black text-amber-600">
                            {reviews.length > 0 
                                ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
                                : "0.0"
                            }
                        </p>
                    </div>
                    <div className="bg-white rounded-2xl p-4 border border-slate-100">
                        <p className="text-sm text-slate-500 font-medium mb-1">5-Star Reviews</p>
                        <p className="text-3xl font-black text-emerald-600">{reviews.filter(r => r.rating === 5).length}</p>
                    </div>
                    <div className="bg-white rounded-2xl p-4 border border-slate-100">
                        <p className="text-sm text-slate-500 font-medium mb-1">Hidden Reviews</p>
                        <p className="text-3xl font-black text-slate-500">{reviews.filter(r => r.visibility === "hidden").length}</p>
                    </div>
                </div>

                {/* Filters */}
                <div className="bg-white rounded-2xl p-4 border border-slate-100 space-y-4">
                    {/* Search */}
                    <div className="relative">
                        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search by customer, product, or review text..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#f15286] focus:ring-2 focus:ring-[#f15286]/20 outline-none text-sm"
                        />
                    </div>

                    {/* Filter controls */}
                    <div className="grid grid-cols-2 gap-3">
                        <select
                            value={ratingFilter}
                            onChange={(e) => setRatingFilter(e.target.value ? parseInt(e.target.value) : "")}
                            className="px-3 py-2.5 rounded-xl border border-slate-200 focus:border-[#f15286] focus:ring-2 focus:ring-[#f15286]/20 outline-none text-sm"
                        >
                            <option value="">All Ratings</option>
                            <option value="5">5 Stars</option>
                            <option value="4">4 Stars</option>
                            <option value="3">3 Stars</option>
                            <option value="2">2 Stars</option>
                            <option value="1">1 Star</option>
                        </select>

                        <select
                            value={visibilityFilter}
                            onChange={(e) => setVisibilityFilter(e.target.value as any)}
                            className="px-3 py-2.5 rounded-xl border border-slate-200 focus:border-[#f15286] focus:ring-2 focus:ring-[#f15286]/20 outline-none text-sm"
                        >
                            <option value="">All Status</option>
                            <option value="visible">Visible</option>
                            <option value="hidden">Hidden</option>
                        </select>
                    </div>
                </div>

                {/* Reviews Table */}
                <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 size={32} className="animate-spin text-[#f15286]" />
                        </div>
                    ) : paginatedReviews.length === 0 ? (
                        <div className="text-center py-12">
                            <p className="text-slate-500 text-sm">No reviews found</p>
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-slate-100 bg-slate-50">
                                            <th className="px-4 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Product</th>
                                            <th className="px-4 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Customer</th>
                                            <th className="px-4 py-3 text-center text-xs font-bold text-slate-600 uppercase tracking-wider">Rating</th>
                                            <th className="px-4 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Comment Preview</th>
                                            <th className="px-4 py-3 text-center text-xs font-bold text-slate-600 uppercase tracking-wider">Status</th>
                                            <th className="px-4 py-3 text-center text-xs font-bold text-slate-600 uppercase tracking-wider">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {paginatedReviews.map((review) => (
                                            <tr key={review._id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-2">
                                                        {review.productImage && (
                                                            <div className="w-10 h-10 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                                                                <Image
                                                                    src={review.productImage}
                                                                    alt={review.productName}
                                                                    width={40}
                                                                    height={40}
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            </div>
                                                        )}
                                                        <div className="min-w-0">
                                                            <p className="font-semibold text-sm text-slate-900 truncate">{review.productName}</p>
                                                            <p className="text-xs text-slate-400">₹{review.productPrice.toFixed(2)}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-2">
                                                        {review.customerImage ? (
                                                            <Image
                                                                src={review.customerImage}
                                                                alt={review.customerName}
                                                                width={32}
                                                                height={32}
                                                                className="w-8 h-8 rounded-full object-cover shrink-0"
                                                            />
                                                        ) : (
                                                            <div className="w-8 h-8 rounded-full bg-[#fdebf0] flex items-center justify-center text-xs font-bold text-[#f15286] shrink-0">
                                                                {review.customerName[0]?.toUpperCase()}
                                                            </div>
                                                        )}
                                                        <div className="min-w-0">
                                                            <p className="font-semibold text-sm text-slate-900 truncate">{review.customerName}</p>
                                                            <p className="text-xs text-slate-400 truncate">{review.customerEmail}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-center">
                                                    <div className="flex items-center justify-center gap-1">
                                                        <StarRating rating={review.rating} size={12} />
                                                        <span className="text-xs font-bold text-slate-700 ml-1">{review.rating}</span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <p className="text-sm text-slate-600 line-clamp-2">{review.comment}</p>
                                                </td>
                                                <td className="px-4 py-3 text-center">
                                                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                                                        review.visibility === "visible"
                                                            ? "bg-emerald-100 text-emerald-700"
                                                            : "bg-slate-100 text-slate-600"
                                                    }`}>
                                                        {review.visibility === "visible" ? (
                                                            <>
                                                                <Eye size={12} />
                                                                Visible
                                                            </>
                                                        ) : (
                                                            <>
                                                                <EyeOff size={12} />
                                                                Hidden
                                                            </>
                                                        )}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-center">
                                                    <button
                                                        onClick={() => setSelectedReview(review)}
                                                        className="px-2.5 py-1.5 text-xs font-semibold text-[#f15286] hover:bg-[#fdebf0] rounded-lg transition-colors"
                                                    >
                                                        View
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between">
                                    <p className="text-sm text-slate-600">
                                        Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, reviews.length)} of {reviews.length}
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                            disabled={currentPage === 1}
                                            className="p-1.5 border border-slate-200 rounded-lg disabled:opacity-50 hover:bg-slate-50 transition-colors"
                                        >
                                            <ChevronLeft size={16} />
                                        </button>
                                        <span className="text-sm text-slate-600">
                                            Page {currentPage} of {totalPages}
                                        </span>
                                        <button
                                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                            disabled={currentPage === totalPages}
                                            className="p-1.5 border border-slate-200 rounded-lg disabled:opacity-50 hover:bg-slate-50 transition-colors"
                                        >
                                            <ChevronRight size={16} />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* Review Details Modal */}
            {selectedReview && (
                <>
                    {/* Backdrop */}
                    <div
                        className="fixed inset-0 bg-black/30 backdrop-blur-sm z-999 transition-opacity"
                        onClick={() => setSelectedReview(null)}
                    />

                    {/* Modal */}
                    <div className="fixed inset-0 z-1000 flex items-center justify-center p-4">
                        <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
                            {/* Header */}
                            <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between">
                                <h2 className="text-lg font-black text-slate-900">Review Details</h2>
                                <button
                                    onClick={() => setSelectedReview(null)}
                                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            {/* Content */}
                            <div className="px-6 py-6 space-y-6">
                                {/* Product Info */}
                                <div>
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Product</p>
                                    <div className="flex gap-3">
                                        {selectedReview.productImage && (
                                            <div className="w-16 h-16 rounded-xl bg-slate-100 overflow-hidden shrink-0">
                                                <Image
                                                    src={selectedReview.productImage}
                                                    alt={selectedReview.productName}
                                                    width={64}
                                                    height={64}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                        )}
                                        <div className="flex-1 min-w-0">
                                            <p className="font-bold text-slate-900 line-clamp-2">{selectedReview.productName}</p>
                                            <p className="text-sm text-slate-500 mt-1">₹{selectedReview.productPrice.toFixed(2)}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Customer Info */}
                                <div>
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Customer</p>
                                    <div className="flex items-center gap-3">
                                        {selectedReview.customerImage ? (
                                            <Image
                                                src={selectedReview.customerImage}
                                                alt={selectedReview.customerName}
                                                width={48}
                                                height={48}
                                                className="w-12 h-12 rounded-full object-cover shrink-0"
                                            />
                                        ) : (
                                            <div className="w-12 h-12 rounded-full bg-[#fdebf0] flex items-center justify-center text-sm font-bold text-[#f15286] shrink-0">
                                                {selectedReview.customerName[0]?.toUpperCase()}
                                            </div>
                                        )}
                                        <div className="min-w-0">
                                            <p className="font-bold text-slate-900">{selectedReview.customerName}</p>
                                            <p className="text-xs text-slate-500 truncate">{selectedReview.customerEmail}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Rating */}
                                <div>
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Rating</p>
                                    <div className="flex items-center gap-2">
                                        <StarRating rating={selectedReview.rating} size={16} />
                                        <span className="text-lg font-black text-slate-900">{selectedReview.rating}</span>
                                        <span className="text-sm text-slate-500">/5</span>
                                    </div>
                                </div>

                                {/* Review Text */}
                                <div>
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Review</p>
                                    <p className="text-sm text-slate-600 leading-relaxed">{selectedReview.comment}</p>
                                </div>

                                {/* Date & Status */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Date</p>
                                        <p className="text-sm font-semibold text-slate-900">
                                            {new Date(selectedReview.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Status</p>
                                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold ${
                                            selectedReview.visibility === "visible"
                                                ? "bg-emerald-100 text-emerald-700"
                                                : "bg-slate-100 text-slate-600"
                                        }`}>
                                            {selectedReview.visibility === "visible" ? (
                                                <>
                                                    <Eye size={12} />
                                                    Visible
                                                </>
                                            ) : (
                                                <>
                                                    <EyeOff size={12} />
                                                    Hidden
                                                </>
                                            )}
                                        </span>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="border-t border-slate-100 pt-4 space-y-2">
                                    <button
                                        onClick={() => {
                                            handleToggleVisibility(selectedReview._id, selectedReview.visibility);
                                        }}
                                        disabled={actionLoading === selectedReview._id}
                                        className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200 transition-colors disabled:opacity-50"
                                    >
                                        {actionLoading === selectedReview._id ? (
                                            <Loader2 size={18} className="animate-spin" />
                                        ) : selectedReview.visibility === "visible" ? (
                                            <>
                                                <EyeOff size={18} />
                                                Hide Review
                                            </>
                                        ) : (
                                            <>
                                                <Eye size={18} />
                                                Unhide Review
                                            </>
                                        )}
                                    </button>
                                    <button
                                        onClick={() => {
                                            handleDeleteReview(selectedReview._id);
                                            setSelectedReview(null);
                                        }}
                                        disabled={actionLoading === selectedReview._id}
                                        className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-red-50 text-red-600 font-semibold hover:bg-red-100 transition-colors disabled:opacity-50"
                                    >
                                        {actionLoading === selectedReview._id ? (
                                            <Loader2 size={18} className="animate-spin" />
                                        ) : (
                                            <>
                                                <Trash2 size={18} />
                                                Delete Review
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </AdminPageLayout>
    );
}
