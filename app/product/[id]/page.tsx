"use client";

import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { useToast } from "../../context/ToastContext";
import Image from "next/image";
import {
    ArrowLeft,
    ShoppingBag,
    Heart,
    Star,
    ChevronLeft,
    ChevronRight,
    Shield,
    Truck,
    RotateCcw,
    Loader2,
    PackageX,
} from "lucide-react";

// Static PRODUCTS dictionary removed in favor of dynamic MongoDB data.

function StarRating({ rating, size = 16 }: { rating: number; size?: number }) {
    return (
        <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((s) => {
                const filled = rating >= s;
                const partial = !filled && rating > s - 1;
                return (
                    <div key={s} className="relative" style={{ width: size, height: size }}>
                        <Star
                            size={size}
                            className="text-slate-200"
                            fill="#e2e8f0"
                        />
                        {(filled || partial) && (
                            <div
                                className="absolute inset-0 overflow-hidden"
                                style={{ width: partial ? `${(rating - (s - 1)) * 100}%` : "100%" }}
                            >
                                <Star size={size} className="text-amber-400" fill="#fbbf24" />
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    
    const [product, setProduct] = useState<any>(null);
    const [reviews, setReviews] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [reviewsLoading, setReviewsLoading] = useState(true);

    const { addItem } = useCart();
    const { toggleItem, isWishlisted } = useWishlist();
    const { addToast } = useToast();
    
    const wishlisted = product ? isWishlisted(product.slug) : false;

    const [currentImage, setCurrentImage] = useState(0);
    const [selectedFinish, setSelectedFinish] = useState(0);

    useEffect(() => {
        // Fetch product
        fetch(`/api/products/${id}`)
            .then(res => res.json())
            .then(data => {
                if (data && !data.error) setProduct(data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Failed to fetch product", err);
                setLoading(false);
            });

        // Fetch reviews
        fetch(`/api/reviews/${id}`)
            .then(res => res.json())
            .then(data => {
                if (data && !data.error) setReviews(data);
                setReviewsLoading(false);
            })
            .catch(err => {
                console.error("Failed to fetch reviews", err);
                setReviewsLoading(false);
            });
    }, [id]);

    const handlePrevImage = () => {
        if (!product) return;
        setCurrentImage((p) => (p === 0 ? product.images.length - 1 : p - 1));
    }
    const handleNextImage = () => {
        if (!product) return;
        setCurrentImage((p) => (p === product.images.length - 1 ? 0 : p + 1));
    }

    const handleAddToCart = () => {
        if (!product || product.stock === 0) return;
        addItem({
            id: product.slug,
            name: product.name,
            finish: product.finishes && product.finishes.length > 0 ? product.finishes[selectedFinish].name : "Standard",
            price: product.price,
            image: product.images?.[currentImage] || "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=200&auto=format&fit=crop",
        });
        addToast(`Added ${product.name} to cart!`);
    };

    const handleBuyNow = () => {
        if (!product || product.stock === 0) return;
        handleAddToCart();
        router.push("/checkout");
    };

    const isOutOfStock = product ? product.stock === 0 : false;

    if (loading) {
        return (
            <div className="min-h-screen bg-[#faf9f9] flex flex-col items-center justify-center">
                <Loader2 className="animate-spin text-[#f15286] mb-4" size={40} />
                <p className="text-slate-500 font-medium">Unveiling beauty...</p>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen bg-[#faf9f9] flex flex-col items-center justify-center">
                <p className="text-slate-500 text-lg mb-4">Product not found.</p>
                <Link href="/" className="bg-[#f15286] text-white px-6 py-2 rounded-full font-bold">Return Home</Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#faf9f9] font-sans text-slate-800 pb-28">
            {/* Top Navbar */}
            <header className="bg-white sticky top-0 z-50 shadow-sm">
                <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
                    <button onClick={() => router.back()} className="p-2 rounded-full hover:bg-slate-100 transition-colors text-slate-700">
                        <ArrowLeft size={22} strokeWidth={2} />
                    </button>
                    <div className="text-base font-bold tracking-tight">
                        <span>Crafted</span>
                        <span className="text-[#f15286]">Love</span>
                    </div>
                    <Link href="/cart" className="p-2 rounded-full hover:bg-slate-100 transition-colors text-slate-700">
                        <ShoppingBag size={22} strokeWidth={1.8} />
                    </Link>
                </div>
            </header>

            <div className="max-w-2xl mx-auto">
                {/* ── IMAGE CAROUSEL ── */}
                <div className="relative w-full bg-white overflow-hidden" style={{ aspectRatio: "4/3.5" }}>
                    <Image
                        src={product.images?.[currentImage] || "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=800&auto=format&fit=crop"}
                        alt={product.name}
                        fill
                        priority
                        className="object-cover transition-opacity duration-300"
                        sizes="(max-width: 768px) 100vw, 800px"
                    />

                    {/* Prev / Next */}
                    {product.images.length > 1 && (
                        <>
                            <button
                                onClick={handlePrevImage}
                                className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur p-2 rounded-full shadow hover:bg-white transition-colors"
                            >
                                <ChevronLeft size={20} />
                            </button>
                            <button
                                onClick={handleNextImage}
                                className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur p-2 rounded-full shadow hover:bg-white transition-colors"
                            >
                                <ChevronRight size={20} />
                            </button>
                        </>
                    )}

                    {/* Dot indicators */}
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
                        {product.images.map((_: string, i: number) => (
                            <button
                                key={i}
                                onClick={() => setCurrentImage(i)}
                                className={`h-1.5 rounded-full transition-all ${i === currentImage ? "w-5 bg-[#f15286]" : "w-1.5 bg-white/70"
                                    }`}
                            />
                        ))}
                    </div>
                </div>

                {/* ── PRODUCT INFO ── */}
                <div className="px-5 pt-6 pb-4">
                    {/* Badge + Wishlist */}
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            {isOutOfStock ? (
                                <span className="text-red-500 text-[11px] font-bold tracking-widest uppercase bg-red-50 px-3 py-1 rounded-full">
                                    Out of Stock
                                </span>
                            ) : (
                                product.badge && (
                                    <span className="text-[#f15286] text-[11px] font-bold tracking-widest uppercase bg-[#fdebf0] px-3 py-1 rounded-full">
                                        {product.badge}
                                    </span>
                                )
                            )}
                        </div>
                        <button
                            onClick={() => toggleItem({
                                id: product.slug,
                                name: product.name,
                                category: product.category || "Designer",
                                price: product.price,
                                image: product.images?.[0] || "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=200&auto=format&fit=crop",
                                rating: product.averageRating || 0,
                            })}
                            className={`p-2 rounded-full transition-all ${wishlisted
                                ? "text-[#f15286] bg-[#fdebf0]"
                                : "text-slate-400 hover:bg-slate-100"
                                }`}
                        >
                            <Heart size={22} fill={wishlisted ? "#f15286" : "none"} />
                        </button>
                    </div>

                    {/* Title */}
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight mb-3">
                        {product.name}
                    </h1>

                    {/* Rating + Price row */}
                    <div className="flex items-end justify-between mb-6">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <StarRating rating={product.averageRating || 0} size={16} />
                                <span className="text-sm font-bold text-slate-700">{(product.averageRating || 0).toFixed(1)}</span>
                            </div>
                            <p className="text-xs text-slate-400">Based on {product.reviewCount || 0} reviews</p>
                        </div>
                        <div className="text-right">
                            <p className="text-2xl font-extrabold text-slate-900">
                                ₹{(product.price || 0).toFixed(2)}
                            </p>
                            {product.freeShippingOver && (
                                <p className="text-xs text-[#f15286] font-medium mt-0.5">
                                    Free shipping on orders over ₹{product.freeShippingOver}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="border-t border-slate-100 mb-6" />

                    {/* Metal Finish Selector */}
                    {product.finishes && product.finishes.length > 0 && (
                        <div className="mb-6">
                            <p className="text-sm font-bold text-slate-700 mb-3">
                                Option:{" "}
                                <span className="text-[#f15286] font-semibold">
                                    {product.finishes[selectedFinish]?.name}
                                </span>
                            </p>
                            <div className="flex items-center gap-3">
                                {product.finishes.map((finish: { name: string; hex: string }, i: number) => (
                                    <button
                                        key={i}
                                        onClick={() => setSelectedFinish(i)}
                                        title={finish.name}
                                        className={`w-9 h-9 rounded-full transition-all ${selectedFinish === i
                                            ? "ring-2 ring-offset-2 ring-[#f15286] scale-110"
                                            : "ring-1 ring-slate-200 hover:scale-105"
                                            }`}
                                        style={{ backgroundColor: finish.hex }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Description */}
                    <div className="bg-[#fdf7f8] rounded-2xl p-4 text-sm text-slate-600 leading-relaxed">
                        {product.description}
                    </div>

                    {/* Trust badges */}
                    <div className="mt-5 grid grid-cols-3 gap-2">
                        {[
                            { icon: <Shield size={16} />, label: "Secure Payment" },
                            { icon: <Truck size={16} />, label: "Free Shipping" },
                            { icon: <RotateCcw size={16} />, label: "Easy Returns" },
                        ].map((item, i) => (
                            <div
                                key={i}
                                className="flex flex-col items-center gap-1.5 bg-white rounded-xl p-3 text-center text-[11px] text-slate-500 font-medium border border-slate-100"
                            >
                                <span className="text-[#f15286]">{item.icon}</span>
                                {item.label}
                            </div>
                        ))}
                    </div>
                </div>

                {/* ── MEET THE MAKER ── */}
                {product.maker && (
                    <section className="mx-4 mt-4 bg-white rounded-3xl p-5 border border-slate-100 shadow-sm">
                        <h2 className="text-base font-bold text-slate-800 mb-4">Meet the Maker</h2>
                        <div className="flex items-center gap-3 mb-4">
                            {product.maker.avatar && (
                                <img
                                    src={product.maker.avatar}
                                    alt={product.maker.name}
                                    className="w-12 h-12 rounded-full object-cover ring-2 ring-[#fdebf0]"
                                />
                            )}
                            <div>
                                <p className="font-bold text-sm text-slate-800">{product.maker.name}</p>
                                <p className="text-xs text-[#f15286] font-semibold">{product.maker.title}</p>
                            </div>
                        </div>
                        <p className="text-slate-500 text-sm leading-relaxed mb-4 italic">
                            {product.maker.quote}
                        </p>
                        {/* Studio gallery */}
                        {product.maker.gallery && product.maker.gallery.length > 0 && (
                            <div className="grid grid-cols-3 gap-2">
                                {product.maker.gallery.map((src: string, i: number) => (
                                    <div key={i} className="aspect-square rounded-xl overflow-hidden bg-slate-100">
                                        <img src={src} alt={`Studio ${i + 1}`} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {/* ── CUSTOMER REVIEWS ── */}
                <section className="mx-4 mt-4 bg-white rounded-3xl p-5 border border-slate-100 shadow-sm">
                    <h2 className="text-base font-bold text-slate-800 mb-5">Customer Reviews</h2>
                    
                    {reviewsLoading ? (
                        <div className="flex justify-center py-8">
                            <Loader2 size={24} className="animate-spin text-[#f15286]" />
                        </div>
                    ) : reviews && reviews.reviews && reviews.reviews.length > 0 ? (
                        <>
                            <div className="flex items-start gap-6 mb-6">
                                {/* Big average score */}
                                <div className="flex flex-col items-center">
                                    <p className="text-5xl font-extrabold text-slate-900">{reviews.stats.averageRating.toFixed(1)}</p>
                                    <StarRating rating={reviews.stats.averageRating} size={14} />
                                    <p className="text-xs text-slate-400 mt-1">{reviews.stats.totalReviews} reviews</p>
                                </div>
                                {/* Breakdown bars */}
                                <div className="flex-1 flex flex-col gap-2">
                                    {[5, 4, 3, 2, 1].map((stars) => (
                                        <div key={stars} className="flex items-center gap-2">
                                            <span className="text-xs text-slate-500 w-4 text-right">{stars}</span>
                                            <Star size={11} className="text-amber-400 fill-amber-400 flex-shrink-0" />
                                            <div className="flex-1 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                                                <div
                                                    className="h-full rounded-full bg-[#f15286]"
                                                    style={{ width: `${reviews.stats.distribution[stars]}%` }}
                                                />
                                            </div>
                                            <span className="text-xs text-slate-400 w-8 text-right">{reviews.stats.distribution[stars]}%</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Customer reviews list */}
                            <div className="space-y-4 border-t border-slate-100 pt-4">
                                {reviews.reviews.slice(0, 3).map((review: any, idx: number) => (
                                    <div key={idx} className={idx !== 0 ? "border-t border-slate-100 pt-4" : ""}>
                                        <div className="flex items-center gap-2 mb-2">
                                            {review.user?.image ? (
                                                <Image
                                                    src={review.user.image}
                                                    alt={review.user.name}
                                                    width={32}
                                                    height={32}
                                                    className="w-8 h-8 rounded-full object-cover"
                                                />
                                            ) : (
                                                <div className="w-8 h-8 rounded-full bg-[#fdebf0] flex items-center justify-center text-xs font-bold text-[#f15286]">
                                                    {review.user?.name?.[0]?.toUpperCase() || "U"}
                                                </div>
                                            )}
                                            <div>
                                                <p className="text-xs font-bold text-slate-800">{review.user?.name || "Anonymous"}</p>
                                                <p className="text-[11px] text-slate-400">
                                                    {new Date(review.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                </p>
                                            </div>
                                            <div className="ml-auto">
                                                <StarRating rating={review.rating} size={12} />
                                            </div>
                                        </div>
                                        <p className="text-sm text-slate-500 leading-relaxed">
                                            {review.comment}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            {reviews.reviews.length > 3 && (
                                <p className="text-center text-xs text-slate-400 mt-4 pt-4 border-t border-slate-100">
                                    Showing 3 of {reviews.reviews.length} reviews
                                </p>
                            )}
                        </>
                    ) : (
                        <div className="text-center py-8">
                            <p className="text-slate-500 text-sm mb-2">No reviews yet</p>
                            <p className="text-slate-400 text-xs">Be the first to review this product!</p>
                        </div>
                    )}
                </section>
            </div>

            {/* ── STICKY ADD TO CART BAR ── */}
            <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-100 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] px-3 py-3 z-50">
                <div className="max-w-2xl mx-auto flex items-center gap-2 sm:gap-4">
                    <div className="min-w-[70px]">
                        <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Price</p>
                        <p className="text-lg sm:text-xl font-extrabold text-slate-900 leading-tight">₹{(product.price || 0).toFixed(2)}</p>
                    </div>
                    {isOutOfStock ? (
                        <div className="flex-1 flex items-center justify-center gap-2 font-bold py-3 sm:py-4 rounded-xl sm:rounded-2xl text-[13px] sm:text-base text-slate-400 bg-slate-100 cursor-not-allowed">
                            <PackageX size={18} strokeWidth={2} />
                            Out of Stock
                        </div>
                    ) : (
                        <div className="flex-1 flex items-center gap-1.5 sm:gap-2">
                            <button
                                onClick={handleAddToCart}
                                className="flex-1 flex items-center justify-center gap-1 sm:gap-1.5 font-bold py-3 sm:py-4 rounded-xl sm:rounded-2xl text-[13px] sm:text-base text-[#f15286] bg-[#fdebf0] transition-colors hover:bg-[#fbdde6]"
                            >
                                <ShoppingBag size={16} strokeWidth={2.5} className="sm:w-[18px] sm:h-[18px]" />
                                <span className="truncate">Add to Cart</span>
                            </button>
                            <button
                                onClick={handleBuyNow}
                                className="flex-1 flex items-center justify-center font-bold py-3 sm:py-4 rounded-xl sm:rounded-2xl text-[13px] sm:text-base text-white transition-all shadow-lg bg-[#f15286] hover:bg-[#d83f70] hover:shadow-xl hover:-translate-y-0.5 truncate"
                            >
                                Buy Now
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
