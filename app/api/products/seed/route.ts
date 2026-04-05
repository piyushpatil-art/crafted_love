import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Product from "@/models/Product";

// Hardcoded data matching PRODUCTS from app/product/[id]/page.tsx
const SEED_PRODUCTS = [
    {
        slug: "moonlight-pearl-drops",
        badge: "HANDMADE",
        name: "Moonlight Pearl Drops",
        averageRating: 4.9,
        reviewCount: 124,
        price: 85,
        freeShippingOver: 50,
        finishes: [
            { name: "Rose Gold", hex: "#c7956c" },
            { name: "Silver", hex: "#a8a9ad" },
            { name: "Gold", hex: "#d4a83a" },
        ],
        description: "Each petal is individually hand-stamped and polished to a brilliant shine. Made from recycled 14k rose gold fill. A timeless everyday piece that pairs beautifully with any look, from casual mornings to special evenings.",
        images: [
            "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=600&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?q=80&w=800&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?q=80&w=800&auto=format&fit=crop",
        ],
        maker: {
            name: "Elena Rossi",
            title: "Master Goldsmith",
            avatar: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?q=80&w=200&auto=format&fit=crop",
            quote: '"I started CraftedLove in my small home studio 10 years ago. Every piece is inspired by the organic shapes found in nature. I believe jewelry should tell a story of love and dedication."',
            gallery: [
                "https://images.unsplash.com/photo-1573408301185-9519f94815b6?q=80&w=200&auto=format&fit=crop",
                "https://images.unsplash.com/photo-1601121141499-ac7b0a82d4ba?q=80&w=200&auto=format&fit=crop",
                "https://images.unsplash.com/photo-1617038220319-276d3cfab638?q=80&w=200&auto=format&fit=crop",
            ],
        },
        category: "Earrings • Sterling Silver",
        stock: 50,
    },
    {
        slug: "rose-gold-bloom",
        badge: "BESTSELLER",
        name: "Rose Gold Petal Necklace",
        averageRating: 4.8,
        reviewCount: 124,
        price: 249,
        freeShippingOver: 50,
        finishes: [
            { name: "Rose Gold", hex: "#c7956c" },
            { name: "Silver", hex: "#a8a9ad" },
            { name: "Gold", hex: "#d4a83a" },
        ],
        description: "Each petal is individually hand-stamped and polished to a brilliant shine. Made from recycled 14k rose gold fill.",
        images: [
            "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=800&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?q=80&w=800&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=800&auto=format&fit=crop",
        ],
        maker: {
            name: "Elena Rossi",
            title: "Master Goldsmith",
            avatar: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?q=80&w=200&auto=format&fit=crop",
            quote: '"I started CraftedLove in my small home studio 10 years ago. Every piece is inspired by the organic shapes found in nature. I believe jewelry should tell a story of love and dedication."',
            gallery: [
                "https://images.unsplash.com/photo-1573408301185-9519f94815b6?q=80&w=200&auto=format&fit=crop",
                "https://images.unsplash.com/photo-1601121141499-ac7b0a82d4ba?q=80&w=200&auto=format&fit=crop",
                "https://images.unsplash.com/photo-1617038220319-276d3cfab638?q=80&w=200&auto=format&fit=crop",
            ],
        },
        category: "Designer • Rose Gold",
        stock: 25,
    },
    {
        slug: "eternal-crystal-heart",
        badge: "NEW",
        name: "Eternal Crystal Heart",
        averageRating: 5.0,
        reviewCount: 48,
        price: 120,
        freeShippingOver: 50,
        finishes: [
            { name: "Rose Gold", hex: "#c7956c" },
            { name: "Gold", hex: "#d4a83a" },
        ],
        description: "A stunning crystal heart pendant that catches the beautiful light. Accompanied by a delicate 18k chain.",
        images: [
            "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=600&auto=format&fit=crop",
        ],
        maker: {
            name: "Elena Rossi",
            title: "Master Goldsmith",
            avatar: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?q=80&w=200&auto=format&fit=crop",
            quote: '"I believe jewelry should tell a story of love and dedication."',
            gallery: [],
        },
        category: "Necklace • 18k Rose Gold",
        stock: 12,
    },
    {
        slug: "dainty-stacker-set",
        name: "Dainty Stacker Set",
        averageRating: 4.8,
        reviewCount: 89,
        price: 65,
        freeShippingOver: 50,
        finishes: [
            { name: "Gold", hex: "#d4a83a" },
        ],
        description: "Minimalist stacking rings made from pure gold vermeil. Perfect to wear layered or bare.",
        images: [
            "https://images.unsplash.com/photo-1629224316810-9d8805b95e76?q=80&w=600&auto=format&fit=crop",
        ],
        category: "Rings • Gold Vermeil",
        stock: 100,
    },
    {
        slug: "boho-charm-bracelet",
        name: "Boho Charm Bracelet",
        averageRating: 4.7,
        reviewCount: 56,
        price: 45,
        freeShippingOver: 50,
        finishes: [
            { name: "Mixed Metals", hex: "#b4a996" },
        ],
        description: "Bohemian style charm bracelet with mixed metals and tiny raw gemstones.",
        images: [
            "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=600&auto=format&fit=crop",
        ],
        category: "Bracelets • Mixed Metals",
        stock: 30,
    }
];

export async function POST() {
    try {
        await dbConnect();

        // Clear existing products to prevent duplicates
        await Product.deleteMany({});
        
        // Seed database
        const products = await Product.insertMany(SEED_PRODUCTS);
        
        return NextResponse.json({ 
            success: true, 
            message: "Products seeded successfully", 
            count: products.length 
        });
    } catch (error) {
        console.error("Seed error:", error);
        return NextResponse.json({ error: "Failed to seed products" }, { status: 500 });
    }
}
