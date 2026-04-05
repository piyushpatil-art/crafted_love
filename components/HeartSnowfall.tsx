"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";

export default function HeartSnowfall() {
  const [hearts, setHearts] = useState<Array<{ id: number; left: number; delay: number; duration: number; size: number; opacity: number; rotate: number }>>([]);

  useEffect(() => {
    // Generate hearts entirely on the client to prevent hydration layout mismatch
    const newHearts = Array.from({ length: 40 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100, // horizontal positioning (%)
      delay: Math.random() * 20, // delay animation start
      duration: 15 + Math.random() * 25, // animation fall time (s)
      size: 10 + Math.random() * 25, // heart icon size (px)
      opacity: 0.05 + Math.random() * 0.2, // faint opacity to simulate background
      rotate: Math.random() * 360, // random rotation
    }));
    setHearts(newHearts);
  }, []);

  if (hearts.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-[5]" aria-hidden="true">
      <style>{`
        @keyframes heartFall {
          0% {
            transform: translateY(-15vh) rotate(0deg);
          }
          100% {
            transform: translateY(115vh) rotate(360deg);
          }
        }
      `}</style>
      {hearts.map((h) => (
        <div
          key={h.id}
          className="absolute flex items-center justify-center"
          style={{
            left: `${h.left}%`,
            top: "-15vh",
            opacity: h.opacity,
            animation: `heartFall ${h.duration}s linear ${h.delay}s infinite`,
          }}
        >
          <Heart 
            size={h.size} 
            fill="#f15286" 
            color="#f15286" 
            strokeWidth={1} 
            style={{ transform: `rotate(${h.rotate}deg)` }} 
          />
        </div>
      ))}
    </div>
  );
}
