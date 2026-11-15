import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Product from "@/models/Product";

export const dynamic = "force-dynamic";

export async function GET() {
    try {
        await dbConnect();
        // Fetch all products, sorted newest first
        const products = await Product.find({}).sort({ createdAt: -1 });
        const totalCount = products.length;
        const inStockCount = products.filter((p) => p.stock > 0).length;
        return NextResponse.json({ products, totalCount, inStockCount });
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        await dbConnect();
        const data = await req.json();

        // Ensure a unique slug is generated if not provided
        const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();

        const product = await Product.create({
            name: data.name,
            slug: slug,
            description: data.description,
            price: Number(data.price),
            stock: Number(data.stock),
            category: data.category,
            images: data.images || [],
            isFeaturedHero: data.isFeaturedHero || false,
        });

        return NextResponse.json({ success: true, product });
    } catch (error: any) {
        return NextResponse.json({ error: "Failed to create product", details: error.message }, { status: 500 });
    }
}