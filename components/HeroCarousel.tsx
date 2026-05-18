"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence, PanInfo } from "framer-motion";
import Image from "next/image";
import Link from "next/link";

interface HeroProduct {
  _id?: string;
  slug: string;
  name: string;
  category?: string;
  price?: number;
  images?: string[];
}

interface HeroCarouselProps {
  products: HeroProduct[];
}

export default function HeroCarousel({ products }: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const total = products.length;

  const getIndex = (offset: number) => {
    return ((activeIndex + offset) % total + total) % total;
  };

  const paginate = useCallback(
    (dir: number) => {
      setDirection(dir);
      setActiveIndex((prev) => ((prev + dir) % total + total) % total);
    },
    [total]
  );

  // Auto-play
  useEffect(() => {
    if (total <= 1 || isPaused) return;
    const timer = setInterval(() => paginate(1), 3500);
    return () => clearInterval(timer);
  }, [total, paginate, isPaused]);

  const handleDragEnd = (_: any, info: PanInfo) => {
    const threshold = 40;
    if (info.offset.x < -threshold) {
      paginate(1);
    } else if (info.offset.x > threshold) {
      paginate(-1);
    }
    setIsPaused(false);
  };

  if (products.length === 0) return null;

  // Build visible slides: [prev2, prev, center, next, next2]
  const visibleSlides = [
    { offset: -2, index: getIndex(-2) },
    { offset: -1, index: getIndex(-1) },
    { offset: 0, index: getIndex(0) },
    { offset: 1, index: getIndex(1) },
    { offset: 2, index: getIndex(2) },
  ];

  const getSlideStyles = (offset: number) => {
    const absOffset = Math.abs(offset);
    
    switch (absOffset) {
      case 0: // CENTER — fully visible, no transform
        return {
          x: "0%",
          scale: 1,
          rotateY: 0,
          z: 50,
          opacity: 1,
          blur: 0,
        };
      case 1: // SIDES — slightly tilted, faded, scaled down
        return {
          x: offset < 0 ? "-68%" : "68%",
          scale: 0.78,
          rotateY: offset < 0 ? 25 : -25,
          z: 20,
          opacity: 0.55,
          blur: 2,
        };
      case 2: // FAR SIDES — more tilted, more faded
        return {
          x: offset < 0 ? "-120%" : "120%",
          scale: 0.6,
          rotateY: offset < 0 ? 40 : -40,
          z: 0,
          opacity: 0.2,
          blur: 4,
        };
      default:
        return {
          x: "0%",
          scale: 0,
          rotateY: 0,
          z: -100,
          opacity: 0,
          blur: 8,
        };
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* 3D Carousel Container */}
      <div
        className="relative w-full max-w-[420px] mx-auto"
        style={{ perspective: "1200px", perspectiveOrigin: "50% 50%" }}
      >
        {/* Track area with fixed aspect ratio */}
        <div className="relative w-full aspect-[3/4] flex items-center justify-center">
          {visibleSlides.map(({ offset, index }) => {
            const product = products[index];
            const styles = getSlideStyles(offset);
            const isCenter = offset === 0;

            return (
              <motion.div
                key={`${index}-${offset}`}
                className="absolute inset-0 flex items-center justify-center"
                initial={false}
                animate={{
                  x: styles.x,
                  scale: styles.scale,
                  rotateY: styles.rotateY,
                  z: styles.z,
                  opacity: styles.opacity,
                  filter: `blur(${styles.blur}px)`,
                }}
                transition={{
                  type: "spring",
                  stiffness: 260,
                  damping: 30,
                  mass: 1,
                }}
                style={{
                  zIndex: 50 - Math.abs(offset) * 10,
                  transformStyle: "preserve-3d",
                }}
                // Only the center slide is draggable
                {...(isCenter
                  ? {
                      drag: "x",
                      dragConstraints: { left: 0, right: 0 },
                      dragElastic: 0.15,
                      onDragStart: () => setIsPaused(true),
                      onDragEnd: handleDragEnd,
                    }
                  : {})}
              >
                <Link
                  href={`/product/${product.slug}`}
                  className={`block w-[75%] aspect-[3/4] relative rounded-3xl overflow-hidden ${
                    isCenter
                      ? "shadow-[0_25px_60px_-15px_rgba(0,0,0,0.25)] ring-1 ring-white/20"
                      : "shadow-lg"
                  }`}
                  onClick={(e) => {
                    if (!isCenter) {
                      e.preventDefault();
                      paginate(offset);
                    }
                  }}
                  draggable={false}
                >
                  {/* Product Image */}
                  <Image
                    src={
                      product.images?.[0] ||
                      "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=800"
                    }
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 75vw, 320px"
                    className="object-cover select-none pointer-events-none"
                    priority={Math.abs(offset) <= 1}
                    draggable={false}
                  />

                  {/* Gradient overlay on center slide */}
                  {isCenter && (
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.15, duration: 0.4 }}
                    />
                  )}

                  {/* Product info - center slide only */}
                  {isCenter && (
                    <motion.div
                      className="absolute bottom-0 left-0 right-0 p-5"
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2, duration: 0.45, ease: "easeOut" }}
                    >
                      <p className="text-rose-300 text-[10px] font-bold uppercase tracking-[0.2em] mb-1.5">
                        {product.category || "Featured"}
                      </p>
                      <h3 className="text-white text-[17px] font-extrabold leading-tight mb-1 drop-shadow-lg">
                        {product.name}
                      </h3>
                      {product.price != null && (
                        <p className="text-white/85 text-sm font-bold">
                          ₹{product.price.toFixed(2)}
                        </p>
                      )}
                    </motion.div>
                  )}

                  {/* Soft white shine on non-center slides */}
                  {!isCenter && (
                    <div className="absolute inset-0 bg-white/10 pointer-events-none" />
                  )}
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Dot Indicators */}
      {total > 1 && (
        <div className="flex items-center justify-center gap-2 mt-5">
          {products.map((_, idx) => (
            <button
              key={idx}
              onClick={() => {
                const diff = idx - activeIndex;
                if (diff !== 0) paginate(diff);
              }}
              className="group relative flex items-center justify-center"
              aria-label={`Go to slide ${idx + 1}`}
            >
              <motion.div
                className="rounded-full"
                animate={{
                  width: idx === activeIndex ? 24 : 7,
                  height: 7,
                  backgroundColor:
                    idx === activeIndex ? "#f15286" : "#cbd5e1",
                }}
                transition={{ type: "spring", stiffness: 350, damping: 28 }}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
