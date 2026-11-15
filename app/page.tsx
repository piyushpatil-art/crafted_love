"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "./context/CartContext";
import { useWishlist } from "./context/WishlistContext";
import { useToast } from "./context/ToastContext";
import { ShoppingBag, Heart, User, Search, Star, ArrowRight, Share2, AtSign, PackageX, AlertTriangle, SearchX } from "lucide-react";
import HeroCarousel from "@/components/HeroCarousel";

export default function Home() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [inStockCount, setInStockCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  const { items: cartItems } = useCart();
  const { isWishlisted, toggleItem: toggleWishlist, items: wishlistItemsList } = useWishlist();
  const { addToast } = useToast();

  const wishlistItems = wishlistItemsList.length;

  useEffect(() => {
    fetch("/api/products")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch");
        return res.json();
      })
      .then((data) => {
        if (data.error) {
          setFetchError(true);
        } else {
          setProducts(data.products || []);
          setTotalCount(data.totalCount || 0);
          setInStockCount(data.inStockCount || 0);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch products:", err);
        setFetchError(true);
        setLoading(false);
      });
  }, []);

  const heroList = products.filter(p => p.isFeaturedHero);
  const displayHero = heroList.length > 0 ? heroList : (products.length > 0 ? [products[0]] : []);

  // Derive categories from products for filter dropdown
  const categories = [...new Set(products.map((p: any) => p.category).filter(Boolean))];

  // Apply search + category filter
  const filteredProducts = products.filter((p: any) => {
    const matchesSearch = searchQuery === "" || 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.tags?.some((t: string) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = categoryFilter === "" || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const isFiltering = searchQuery !== "" || categoryFilter !== "";
  const isDbEmpty = totalCount === 0;
  const allOutOfStock = totalCount > 0 && inStockCount === 0;

  return (
    <div className="min-h-screen bg-[#faf9f9] font-sans text-slate-800">
      {/* ── TOP NAVBAR ── */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 shadow-sm transition-all">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-2 group">
            <div className="text-[#f15286] flex items-center justify-center transform group-hover:rotate-12 transition-transform">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m8 2 1.88 1.88"/><path d="M14.12 3.88 16 2"/><path d="M9 7.13v-1a3.003 3.003 0 1 1 6 0v1"/><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6"/><path d="M12 20v-9"/><path d="M6.53 9C4.6 8.8 3 7.1 3 5"/><path d="M6 13H2"/><path d="M3 21c0-2.1 1.7-3.9 3.8-4"/><path d="M20.97 5c0 2.1-1.6 3.8-3.5 4"/><path d="M22 13h-4"/><path d="M17.2 17c2.1.1 3.8 1.9 3.8 4"/></svg>
            </div>
            <span>Crafted<span className="text-[#f15286]">Love</span></span>
          </Link>

          <div className="flex items-center gap-4 sm:gap-6 lg:gap-8">
            <Link href="/wishlist" className="flex flex-col items-center gap-1 text-slate-500 hover:text-[#f15286] transition-colors relative">
              <div className="relative">
                <Heart size={20} strokeWidth={1.8} />
                {wishlistItems > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-[#f15286] text-white text-[9px] font-bold w-4 h-4 flex items-center justify-center rounded-full animate-in zoom-in">
                    {wishlistItems}
                  </span>
                )}
              </div>
              <span className="text-[9px] font-bold uppercase tracking-widest hidden sm:block">Wishlist</span>
            </Link>
            <Link href="/cart" className="flex flex-col items-center gap-1 text-slate-500 hover:text-[#f15286] transition-colors relative">
              <div className="relative">
                <ShoppingBag size={20} strokeWidth={1.8} />
                {cartItems.length > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-[#f15286] text-white text-[9px] font-bold w-4 h-4 flex items-center justify-center rounded-full animate-in zoom-in">
                    {cartItems.length}
                  </span>
                )}
              </div>
              <span className="text-[9px] font-bold uppercase tracking-widest hidden sm:block">Cart</span>
            </Link>
            <Link href="/profile" className="flex flex-col items-center gap-1 text-slate-500 hover:text-[#f15286] transition-colors">
              <User size={20} strokeWidth={1.8} />
              <span className="text-[9px] font-bold uppercase tracking-widest hidden sm:block">Login</span>
            </Link>
          </div>
        </div>
      </header>

      {/* ── HERO SECTION ── */}
      <section className="relative px-4 pt-8 pb-10 md:py-16 overflow-hidden flex flex-col items-center text-center">
        <div className="absolute inset-0 z-0 opacity-40">
          <div className="absolute top-0 -left-1/4 w-[150%] h-[150%] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-rose-100 via-transparent to-transparent"></div>
        </div>
        
        <div className="relative z-10 max-w-3xl">
          <span className="inline-block text-[#f15286] font-bold text-xs tracking-[0.2em] uppercase bg-[#fdebf0] px-4 py-2 rounded-full mb-5">
            The Spring Collection
          </span>
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold text-slate-900 mb-6 tracking-tight leading-[1.1]">
            Handcrafted luxury for your <span className="text-[#f15286] font-serif italic">everyday</span>.
          </h1>
          <p className="text-slate-500 text-lg sm:text-xl leading-relaxed mb-10 max-w-2xl mx-auto">
            Discover ethically sourced, exquisitely forged pieces designed to capture moments and last lifetimes.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="#featured" className="bg-[#f15286] text-white font-bold text-sm sm:text-base px-8 py-4 rounded-full hover:bg-[#d83f70] hover:shadow-xl hover:shadow-rose-500/20 transition-all active:scale-95">
              Explore Collection
            </Link>
            <a href="https://www.instagram.com/crafted_love24?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==" target="_blank" rel="noopener noreferrer" className="text-slate-600 font-bold text-sm px-8 py-4 sm:text-base hover:text-slate-900 transition-colors">
              Our Story
            </a>
          </div>
        </div>
      </section>

      {/* ── 3D HERO CAROUSEL ── */}
      <section className="py-4 flex flex-col items-center overflow-hidden">
        
        {displayHero.length > 0 && (
          <div className="w-full mb-8">
            <HeroCarousel products={displayHero} />
          </div>
        )}

        {/* 4 Perks Grid */}
        <div className="w-full max-w-2xl grid grid-cols-2 sm:grid-cols-4 gap-y-10 gap-x-4 text-center">
          <div className="flex flex-col items-center gap-2">
            <div className="w-12 h-12 rounded-full border-2 border-[#f15286]/20 flex items-center justify-center text-[#f15286] mb-1">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 7v10c0 2.2-1.8 4-4 4H8c-2.2 0-4-1.8-4-4V7"/><path d="M16 3H8c-1.1 0-2 .9-2 2v2h12V5c0-1.1-.9-2-2-2Z"/><path d="m12 11-2-2"/><path d="M12 11v6"/></svg>
            </div>
            <h4 className="font-bold text-slate-800 text-[13px]">Hand-Crafted</h4>
            <p className="text-[10px] text-slate-400">Pure craftsmanship</p>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="w-12 h-12 rounded-full border-2 border-[#f15286]/20 flex items-center justify-center text-[#f15286] mb-1">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 18H3c-.6 0-1-.4-1-1V7c0-.6.4-1 1-1h10c.6 0 1 .4 1 1v11"/><path d="M14 9h4l4 4v4c0 .6-.4 1-1 1h-2"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>
            </div>
            <h4 className="font-bold text-slate-800 text-[13px]">Fast Delivery</h4>
            <p className="text-[10px] text-slate-400">Worldwide shipping</p>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="w-12 h-12 rounded-full border-2 border-[#f15286]/20 flex items-center justify-center text-[#f15286] mb-1">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>
            </div>
            <h4 className="font-bold text-slate-800 text-[13px]">Sustainable</h4>
            <p className="text-[10px] text-slate-400">Ethically sourced</p>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="w-12 h-12 rounded-full border-2 border-[#f15286]/20 flex items-center justify-center text-[#f15286] mb-1">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="14" x="3" y="8" rx="2"/><path d="M12 5H9a2 2 0 0 0-2 2v1h10V7a2 2 0 0 0-2-2h-3ZM12 8v14"/></svg>
            </div>
            <h4 className="font-bold text-slate-800 text-[13px]">Premium Pack</h4>
            <p className="text-[10px] text-slate-400">Luxury gift box</p>
          </div>
        </div>
      </section>

      {/* ── FEATURED PRODUCTS ARRAY ── */}
      <section id="featured" className="max-w-6xl mx-auto px-4 py-16">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-900 mb-2">Featured Pieces</h2>
            <p className="text-slate-500 font-medium hidden sm:block">Curated selections loved by everyone.</p>
          </div>
        </div>

        {/* Search & Filter Bar — only show when products exist */}
        {!loading && !fetchError && totalCount > 0 && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-10">
            <div className="relative flex-1">
              <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#f15286]/30 focus:border-[#f15286] transition-all"
              />
            </div>
            {categories.length > 0 && (
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#f15286]/30 focus:border-[#f15286] transition-all min-w-[160px]"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            )}
            {isFiltering && (
              <button
                onClick={() => { setSearchQuery(""); setCategoryFilter(""); }}
                className="px-4 py-3 text-sm font-semibold text-[#f15286] bg-[#fdebf0] rounded-xl hover:bg-[#fbdde6] transition-colors whitespace-nowrap"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse flex flex-col group relative">
                <div className="w-full aspect-[4/5] bg-slate-200 rounded-2xl mb-4"></div>
                <div className="h-5 bg-slate-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-slate-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>

        /* Error State */
        ) : fetchError ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-slate-100 shadow-sm">
            <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-5">
              <AlertTriangle size={28} className="text-red-400" />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">Something went wrong</h3>
            <p className="text-slate-500 mb-6">We couldn&apos;t load the products right now. Please try again later.</p>
            <button
              onClick={() => window.location.reload()}
              className="bg-[#f15286] text-white font-bold text-sm px-6 py-3 rounded-full hover:bg-[#d83f70] transition-all"
            >
              Retry
            </button>
          </div>

        /* Scenario 1: Empty database — no products added yet */
        ) : isDbEmpty ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-slate-100 shadow-sm">
            <div className="w-16 h-16 rounded-full bg-[#fdebf0] flex items-center justify-center mx-auto mb-5">
              <span className="text-3xl">✨</span>
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-3">We&apos;re preparing something special!</h3>
            <p className="text-slate-500 max-w-md mx-auto">Products are currently unavailable. Please check back soon.</p>
          </div>

        /* Scenario 5: All products exist but all are out of stock */
        ) : allOutOfStock ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-slate-100 shadow-sm">
            <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center mx-auto mb-5">
              <PackageX size={28} className="text-amber-500" />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-3">All products are currently out of stock</h3>
            <p className="text-slate-500 max-w-md mx-auto">Please check back soon. We&apos;re restocking our collection!</p>
          </div>

        /* Scenario 3: Filter/search returned no results */
        ) : isFiltering && filteredProducts.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-slate-100 shadow-sm">
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-5">
              <SearchX size={28} className="text-slate-400" />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-3">No products found</h3>
            <p className="text-slate-500 max-w-md mx-auto mb-6">Try another category or search.</p>
            <button
              onClick={() => { setSearchQuery(""); setCategoryFilter(""); }}
              className="bg-[#f15286] text-white font-bold text-sm px-6 py-3 rounded-full hover:bg-[#d83f70] transition-all"
            >
              Clear Filters
            </button>
          </div>

        /* Scenario 2 & 4: Normal display with out-of-stock badges */
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-12">
            {filteredProducts.map((product) => {
              const isOutOfStock = product.stock === 0;
              return (
                <div key={product._id} className={`flex flex-col group relative ${isOutOfStock ? "opacity-75" : ""}`}>
                  
                  {/* Image Container */}
                  <Link href={`/product/${product.slug}`} className="w-full aspect-[4/5] bg-slate-100 rounded-3xl mb-4 relative overflow-hidden flex items-center justify-center isolation-auto border border-slate-100">
                    {/* Out of Stock overlay */}
                    {isOutOfStock && (
                      <div className="absolute inset-0 z-20 bg-black/30 flex items-center justify-center rounded-3xl">
                        <span className="bg-white/95 backdrop-blur text-slate-900 text-xs font-black tracking-widest uppercase px-4 py-2 rounded-full shadow-md">
                          Out of Stock
                        </span>
                      </div>
                    )}

                    {product.badge && !isOutOfStock && (
                      <div className="absolute top-3 left-3 z-10 bg-white/90 backdrop-blur text-slate-900 text-[10px] font-black tracking-widest uppercase px-3 py-1.5 rounded-full shadow-sm">
                        {product.badge}
                      </div>
                    )}

                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        toggleWishlist({
                          id: product.slug,
                          name: product.name,
                          category: product.category,
                          price: product.price,
                          image: product.images?.[0] || "",
                          rating: product.averageRating,
                        });
                        addToast(`Wishlist updated!`);
                      }}
                      className={`absolute top-3 right-3 z-30 p-2 rounded-full transition-all duration-300 ${isWishlisted(product.slug)
                          ? "bg-[#fdebf0] text-[#f15286] scale-110"
                          : "bg-white/80 backdrop-blur text-slate-400 hover:text-[#f15286] hover:bg-white"
                        }`}
                    >
                      <Heart
                        size={18}
                        strokeWidth={2}
                        fill={isWishlisted(product.slug) ? "#f15286" : "none"}
                      />
                    </button>

                    <Image
                      src={product.images?.[0] || "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=800&auto=format&fit=crop"}
                      alt={product.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transform group-hover:scale-[1.03] transition-transform duration-700 ease-in-out"
                    />
                  </Link>

                  {/* Details */}
                  <Link href={`/product/${product.slug}`} className="flex flex-col gap-1 px-1">
                    <div className="flex items-center justify-between">
                      <p className="text-xs uppercase tracking-widest text-[#f15286] font-bold">{product.category}</p>
                      <div className="flex items-center gap-1 text-xs font-semibold text-slate-600 bg-white shadow-sm border border-slate-100 px-2 py-0.5 rounded-full">
                        <Star size={10} fill="#f59e0b" className="text-amber-500" />
                        {(product.averageRating || 0).toFixed(1)}
                      </div>
                    </div>
                    <h3 className="font-extrabold text-lg text-slate-900 group-hover:text-[#f15286] transition-colors line-clamp-1">{product.name}</h3>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-slate-500">₹{(product.price || 0).toFixed(2)}</p>
                      {isOutOfStock && (
                        <span className="text-[10px] font-bold uppercase tracking-wider text-red-500 bg-red-50 px-2 py-0.5 rounded-full">
                          Out of Stock
                        </span>
                      )}
                    </div>
                  </Link>
                  
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ── FOOTER ── */}
      <footer className="bg-[#0f1422] py-16 px-6 mt-20">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          
          {/* Top Section */}
          <div className="flex flex-col gap-5 lg:col-span-1">
            <Link href="/" className="text-xl font-black tracking-tight flex items-center gap-2">
              <div className="w-5 h-5 bg-transparent rounded flex items-center justify-center transform">
                <span className="text-[#f15286] text-xl">✨</span>
              </div>
              <span className="text-white">Crafted<span className="text-[#f15286]">Love</span></span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed pr-4">
              Bringing beauty and meaning to every day through artisanal jewelry that celebrates life's special moments.
            </p>
            <div className="flex items-center gap-3">
              <button className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors border border-white/5">
                <Share2 size={15} className="text-slate-400" strokeWidth={2} />
              </button>
              <button className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors border border-white/5">
                <AtSign size={15} className="text-slate-400" strokeWidth={2} />
              </button>
            </div>
          </div>

          {/* Shop */}
          <div className="flex flex-col gap-4">
            <h4 className="font-bold text-white uppercase tracking-[0.2em] text-xs mb-1">Shop</h4>
            <Link href="#" className="text-slate-400 hover:text-white text-sm transition-colors block">Necklaces</Link>
            <Link href="#" className="text-slate-400 hover:text-white text-sm transition-colors block">Earrings</Link>
            <Link href="#" className="text-slate-400 hover:text-white text-sm transition-colors block">Rings</Link>
            <Link href="#" className="text-slate-400 hover:text-white text-sm transition-colors block">Bracelets</Link>
            <Link href="#" className="text-slate-400 hover:text-white text-sm transition-colors block">Custom Gifts</Link>
          </div>

          {/* Support */}
          <div className="flex flex-col gap-4">
            <h4 className="font-bold text-white uppercase tracking-[0.2em] text-xs mb-1">Support</h4>
            <Link href="#" className="text-slate-400 hover:text-white text-sm transition-colors block">Shipping Policy</Link>
            <Link href="#" className="text-slate-400 hover:text-white text-sm transition-colors block">Returns & Exchanges</Link>
            <Link href="#" className="text-slate-400 hover:text-white text-sm transition-colors block">Jewelry Care</Link>
            <Link href="#" className="text-slate-400 hover:text-white text-sm transition-colors block">Contact Us</Link>
            <Link href="#" className="text-slate-400 hover:text-white text-sm transition-colors block">FAQ</Link>
          </div>

          {/* Newsletter */}
          <div className="flex flex-col gap-4 lg:col-span-1">
            <h4 className="font-bold text-white uppercase tracking-[0.2em] text-xs mb-1">Newsletter</h4>
            <p className="text-slate-400 text-sm">Join our jewelry family and get 15% off your first order.</p>
            <form className="mt-1" onSubmit={(e) => e.preventDefault()}>
              <input 
                  type="email" 
                  placeholder="Your email address" 
                  className="bg-white/5 border border-white/10 text-white placeholder:text-slate-500 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#f15286] w-full mb-3" 
              />
              <button type="submit" className="bg-[#f15286] hover:bg-[#d83f70] text-white font-bold py-3 px-4 rounded-lg w-full transition-colors flex justify-center">
                Subscribe
              </button>
            </form>
          </div>

        </div>

        {/* Copyright */}
        <div className="max-w-6xl mx-auto mt-16 pt-8 border-t border-white/5 flex flex-col items-center justify-center text-center gap-3">
          <p className="text-slate-500 text-[11px] font-medium tracking-wide">© 2024 Crafted Love Handmade Jewelry. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-4 text-slate-500 text-[11px] font-medium">
            <Link href="#" className="hover:text-slate-300 transition-colors">Privacy Policy</Link>
            <span className="opacity-0 hidden sm:block">|</span>
            <Link href="#" className="hover:text-slate-300 transition-colors text-center">Terms of Service</Link>
            <span className="opacity-0 hidden sm:block">|</span>
            <Link href="#" className="hover:text-slate-300 transition-colors">Cookie Settings</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
