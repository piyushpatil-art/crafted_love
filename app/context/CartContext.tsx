"use client";

import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";

export interface CartItem {
    id: string;
    name: string;
    finish: string;
    price: number;
    image: string;
    quantity: number;
}

interface CartContextType {
    items: CartItem[];
    addItem: (item: Omit<CartItem, "quantity">) => void;
    removeItem: (id: string, finish: string) => void;
    updateQty: (id: string, finish: string, delta: number) => void;
    clearCart: () => void;
    totalItems: number;
    subtotal: number;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<CartItem[]>([]);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
        try {
            const saved = localStorage.getItem("crafted_love_cart");
            if (saved) {
                setItems(JSON.parse(saved));
            }
        } catch (e) {
            console.error("Failed to load cart from localStorage", e);
        }
    }, []);

    useEffect(() => {
        if (isMounted) {
            localStorage.setItem("crafted_love_cart", JSON.stringify(items));
        }
    }, [items, isMounted]);

    const addItem = useCallback((item: Omit<CartItem, "quantity">) => {
        setItems((prev) => {
            const existing = prev.find((i) => i.id === item.id && i.finish === item.finish);
            if (existing) {
                return prev.map((i) =>
                    i.id === item.id && i.finish === item.finish
                        ? { ...i, quantity: i.quantity + 1 }
                        : i
                );
            }
            return [{ ...item, quantity: 1 }, ...prev];
        });
    }, []);

    const removeItem = useCallback((id: string, finish: string) => {
        setItems((prev) => prev.filter((i) => !(i.id === id && i.finish === finish)));
    }, []);

    const updateQty = useCallback((id: string, finish: string, delta: number) => {
        setItems((prev) =>
            prev
                .map((i) =>
                    i.id === id && i.finish === finish
                        ? { ...i, quantity: i.quantity + delta }
                        : i
                )
                .filter((i) => i.quantity > 0)
        );
    }, []);

    const clearCart = useCallback(() => setItems([]), []);

    const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    return (
        <CartContext.Provider value={{ items, addItem, removeItem, updateQty, clearCart, totalItems, subtotal }}>
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const ctx = useContext(CartContext);
    if (!ctx) throw new Error("useCart must be used inside CartProvider");
    return ctx;
}
