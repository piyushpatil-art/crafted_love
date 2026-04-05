"use client";

import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";

export interface WishlistItem {
    id: string;
    name: string;
    category: string;
    price: number;
    image: string;
    rating: number;
}

interface WishlistContextType {
    items: WishlistItem[];
    toggleItem: (item: WishlistItem) => void;
    isWishlisted: (id: string) => boolean;
    totalItems: number;
}

const WishlistContext = createContext<WishlistContextType | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<WishlistItem[]>([]);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
        try {
            const saved = localStorage.getItem("crafted_love_wishlist");
            if (saved) {
                setItems(JSON.parse(saved));
            }
        } catch (e) {
            console.error("Failed to load wishlist from localStorage", e);
        }
    }, []);

    useEffect(() => {
        if (isMounted) {
            localStorage.setItem("crafted_love_wishlist", JSON.stringify(items));
        }
    }, [items, isMounted]);

    const toggleItem = useCallback((item: WishlistItem) => {
        setItems((prev) => {
            const exists = prev.find((i) => i.id === item.id);
            if (exists) return prev.filter((i) => i.id !== item.id);
            return [item, ...prev];
        });
    }, []);

    const isWishlisted = useCallback(
        (id: string) => items.some((i) => i.id === id),
        [items]
    );

    return (
        <WishlistContext.Provider
            value={{ items, toggleItem, isWishlisted, totalItems: items.length }}
        >
            {children}
        </WishlistContext.Provider>
    );
}

export function useWishlist() {
    const ctx = useContext(WishlistContext);
    if (!ctx) throw new Error("useWishlist must be used inside WishlistProvider");
    return ctx;
}
