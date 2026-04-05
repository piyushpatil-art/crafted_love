import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";
import { ToastProvider } from "./context/ToastContext";
import HeartSnowfall from "../components/HeartSnowfall";

import { Providers } from "./providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CraftedLove — Handmade Jewelry",
  description: "Artisanal handmade jewelry crafted with love. Shop necklaces, earrings, rings, and bracelets.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Providers>
          <ToastProvider>
            <WishlistProvider>
              <CartProvider>
                <HeartSnowfall />
                {children}
              </CartProvider>
            </WishlistProvider>
          </ToastProvider>
        </Providers>
      </body>
    </html>
  );
}

