"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "./context/CartContext";
import { useWishlist } from "./context/WishlistContext";
import { useToast } from "./context/ToastContext";
import { ShoppingBag, Heart, User, Search, Star, ArrowRight, Share2, AtSign, ChevronLeft, ChevronRight } from "lucide-react";

export default function Home() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);

  const { items: cartItems } = useCart();
  const { isWishlisted, toggleItem: toggleWishlist, items: wishlistItemsList } = useWishlist();
  const { addToast } = useToast();

  const wishlistItems = wishlistItemsList.length;

  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => {
        if (!data.error) setProducts(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch products:", err);
        setLoading(false);
      });

    const heroTimer = setInterval(() => {
        setCurrentHeroIndex((prev) => prev + 1);
    }, 5000);
    return () => clearInterval(heroTimer);
  }, []);

  const heroList = products.filter(p => p.isFeaturedHero);
  const displayHero = heroList.length > 0 ? heroList : (products.length > 0 ? [products[0]] : []);
  const safeHeroIndex = displayHero.length > 0 ? currentHeroIndex % displayHero.length : 0;
  const currentHeroProduct = displayHero[safeHeroIndex];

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
      <section className="relative px-4 pt-12 pb-20 md:py-32 overflow-hidden flex flex-col items-center text-center">
        <div className="absolute inset-0 z-0 opacity-40">
          <div className="absolute top-0 -left-1/4 w-[150%] h-[150%] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-rose-100 via-transparent to-transparent"></div>
        </div>
        
        <div className="relative z-10 max-w-3xl">
          <span className="inline-block text-[#f15286] font-bold text-xs tracking-[0.2em] uppercase bg-[#fdebf0] px-4 py-2 rounded-full mb-6">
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
            <Link href="/about" className="text-slate-600 font-bold text-sm px-8 py-4 sm:text-base hover:text-slate-900 transition-colors">
              Our Story
            </Link>
          </div>
        </div>
      </section>

      {/* ── DYNAMIC HIGHLIGHTED SECTION ── */}
      <section className="px-4 py-8 flex flex-col items-center">
        
        {currentHeroProduct && (
          <div className="w-full max-w-sm rounded-[32px] bg-gradient-to-br from-rose-200 to-rose-300 p-1 shadow-[0_20px_40px_-15px_rgba(241,82,134,0.3)] relative isolation-auto mb-16 overflow-visible">
            {displayHero.length > 1 && (
              <div className="absolute -left-4 top-1/2 -translate-y-1/2 z-20">
                 <button onClick={() => setCurrentHeroIndex(prev => prev === 0 ? displayHero.length - 1 : prev - 1)} className="bg-white/90 p-2 rounded-full shadow-md text-slate-600 hover:text-[#f15286] transition-colors"><ChevronLeft size={18} /></button>
              </div>
            )}
            {displayHero.length > 1 && (
              <div className="absolute -right-4 top-1/2 -translate-y-1/2 z-20">
                 <button onClick={() => setCurrentHeroIndex(prev => prev + 1)} className="bg-white/90 p-2 rounded-full shadow-md text-slate-600 hover:text-[#f15286] transition-colors"><ChevronRight size={18} /></button>
              </div>
            )}
            
            <Link href={`/product/${currentHeroProduct.slug}`} className="w-full rounded-[30px] overflow-hidden relative shadow-inner aspect-[4/5] flex items-end">
              <Image 
                  src={currentHeroProduct.images?.[0] || "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=800"} 
                  alt={currentHeroProduct.name} 
                  fill 
                  className="object-cover transition-opacity duration-500 hover:scale-105" 
              />
              
              <div className="relative z-10 bg-white/90 backdrop-blur-md rounded-2xl mx-4 mb-4 p-4 flex justify-between items-center w-full shadow-lg">
                <div className="flex-1 pr-2 min-w-0">
                  <h3 className="font-extrabold text-slate-800 text-sm truncate">{currentHeroProduct.name}</h3>
                  <p className="text-[10px] text-slate-400 font-medium tracking-wide truncate">{currentHeroProduct.category} Collection</p>
                </div>
                <p className="text-[#f15286] font-extrabold text-sm whitespace-nowrap">₹{(currentHeroProduct.price || 0).toFixed(2)}</p>
              </div>
            </Link>

            {displayHero.length > 1 && (
              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 flex gap-1.5">
                {displayHero.map((_, i) => (
                  <div key={i} className={`h-1.5 rounded-full transition-all ${i === safeHeroIndex ? "w-6 bg-[#f15286]" : "w-1.5 bg-slate-300"}`} />
                ))}
              </div>
            )}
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
        <div className="flex items-end justify-between mb-10">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-900 mb-2">Featured Pieces</h2>
            <p className="text-slate-500 font-medium hidden sm:block">Curated selections loved by everyone.</p>
          </div>
          <Link href="/category/all" className="flex items-center gap-1 text-[#f15286] font-bold text-sm group hover:underline">
            View All
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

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
        ) : products.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-slate-100 shadow-sm">
            <span className="text-4xl mb-4 block">✨</span>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">Our vault is currently closed</h3>
            <p className="text-slate-500">We are busy forging new breathtaking pieces. Check back very soon!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-12">
            {products.map((product) => (
              <div key={product._id} className="flex flex-col group relative">
                
                {/* Image Container */}
                <Link href={`/product/${product.slug}`} className="w-full aspect-[4/5] bg-slate-100 rounded-3xl mb-4 relative overflow-hidden flex items-center justify-center isolation-auto border border-slate-100">
                  {product.badge && (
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
                    className={`absolute top-3 right-3 z-10 p-2 rounded-full transition-all duration-300 ${isWishlisted(product.slug)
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
                  <p className="font-bold text-slate-500">₹{(product.price || 0).toFixed(2)}</p>
                </Link>
                
              </div>
            ))}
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
