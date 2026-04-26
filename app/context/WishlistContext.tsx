"use client";

import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";
import { useSession } from "next-auth/react";

export interface WishlistItem {
    id: string; // Resolves to Product slug or _id 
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
    const { data: session, status } = useSession();
    const [items, setItems] = useState<WishlistItem[]>([]);
    const [isMounted, setIsMounted] = useState(false);

    // Initial load: from DB if auth'd, else local storage
    useEffect(() => {
        setIsMounted(true);
        if (status === "authenticated") {
            // Retrieve any local items saved while logged out
            const localSaved = localStorage.getItem("crafted_love_wishlist");
            const localItems = localSaved ? JSON.parse(localSaved) : [];

            fetch("/api/wishlist")
                .then((res) => res.json())
                .then(async (data) => {
                    let mapped: WishlistItem[] = [];
                    if (Array.isArray(data)) {
                        mapped = data.map((p: any) => ({
                            id: p.slug || p._id,
                            name: p.name,
                            category: p.category || "Jewelry",
                            price: p.price,
                            image: p.images?.[0] || "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=200&auto=format&fit=crop",
                            rating: p.averageRating || 0,
                        }));
                    }

                    // Merge local items that aren't in the DB yet
                    const dbIds = new Set(mapped.map((i: any) => i.id));
                    const newItemsToSync = localItems.filter((i: any) => i.id && !dbIds.has(i.id));

                    if (newItemsToSync.length > 0) {
                        setItems([...newItemsToSync, ...mapped]);
                        
                        // Sync them up to the backend sequentially
                        for (const item of newItemsToSync) {
                            try {
                                await fetch("/api/wishlist", {
                                    method: "POST",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ productId: item.id, action: "add" }),
                                });
                            } catch (e) {
                                console.error("Failed to sync migrated item", item.id);
                            }
                        }
                        // Clear local storage after successful migration
                        localStorage.removeItem("crafted_love_wishlist");
                    } else {
                        setItems(mapped);
                    }
                })
                .catch((e) => console.error("Failed to fetch DB wishlist", e));
        } else if (status === "unauthenticated") {
            try {
                const saved = localStorage.getItem("crafted_love_wishlist");
                if (saved) {
                    setItems(JSON.parse(saved));
                }
            } catch (e) {
                console.error("Failed to load wishlist from localStorage", e);
            }
        }
    }, [status]);

    // Save to local storage for guests ONLY
    useEffect(() => {
        if (isMounted && status === "unauthenticated") {
            localStorage.setItem("crafted_love_wishlist", JSON.stringify(items));
        }
    }, [items, isMounted, status]);

    const toggleItem = useCallback(
        async (item: WishlistItem) => {
            const exists = items.find((i) => i.id === item.id);
            const action = exists ? "remove" : "add";

            // Optimistic UI Update
            setItems((prev) => {
                if (exists) return prev.filter((i) => i.id !== item.id);
                return [item, ...prev];
            });

            // If user is logged in, sync with database
            if (status === "authenticated") {
                try {
                    await fetch("/api/wishlist", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ productId: item.id, action }),
                    });
                } catch (e) {
                    console.error("Failed to sync wishlist with DB", e);
                }
            }
        },
        [items, status]
    );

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
