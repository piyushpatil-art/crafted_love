import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Product from "@/models/Product";
import mongoose from "mongoose";

export const dynamic = "force-dynamic";

// GET: Fetch product by ID or Slug
export async function GET(
    request: Request,
    { params }: { params: Promise<{ slug: string }> }
) {
    try {
        await dbConnect();
        const { slug } = await params;

        let product;
        if (mongoose.isValidObjectId(slug)) {
            product = await Product.findById(slug);
        } else {
            product = await Product.findOne({ slug });
        }

        if (!product) {
            return NextResponse.json({ error: "Product not found" }, { status: 404 });
        }

        return NextResponse.json(product);
    } catch (error: any) {
        console.error("GET Product Error:", error);
        return NextResponse.json(
            { error: "Failed to fetch product", details: error.message },
            { status: 500 }
        );
    }
}

// PUT: Update product by ID (slug param will contain the product ID)
export async function PUT(
    request: Request,
    { params }: { params: Promise<{ slug: string }> }
) {
    try {
        await dbConnect();
        const { slug } = await params; // This holds the ID

        if (!mongoose.isValidObjectId(slug)) {
            return NextResponse.json({ error: "Invalid product ID format" }, { status: 400 });
        }

        const existingProduct = await Product.findById(slug);
        if (!existingProduct) {
            return NextResponse.json({ error: "Product not found" }, { status: 404 });
        }

        const data = await request.json();

        // Validate required fields
        if (!data.name || !data.category || data.price === undefined || data.stock === undefined) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        const updateData: any = {
            name: data.name,
            description: data.description || "",
            price: Number(data.price),
            stock: Number(data.stock),
            category: data.category,
            images: data.images || [],
            isFeaturedHero: !!data.isFeaturedHero,
        };

        // Regenerate unique slug only if the name has changed
        if (data.name !== existingProduct.name) {
            updateData.slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();
        }

        const updatedProduct = await Product.findByIdAndUpdate(
            slug,
            updateData,
            { new: true, runValidators: true }
        );

        return NextResponse.json({ success: true, product: updatedProduct });
    } catch (error: any) {
        console.error("PUT Product Error:", error);
        return NextResponse.json(
            { error: "Failed to update product", details: error.message },
            { status: 500 }
        );
    }
}

// DELETE: Remove product by ID (slug param will contain the product ID)
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ slug: string }> }
) {
    try {
        await dbConnect();
        const { slug } = await params; // This holds the ID

        if (!mongoose.isValidObjectId(slug)) {
            return NextResponse.json({ error: "Invalid product ID format" }, { status: 400 });
        }

        const deletedProduct = await Product.findByIdAndDelete(slug);
        if (!deletedProduct) {
            return NextResponse.json({ error: "Product not found" }, { status: 404 });
        }

        return NextResponse.json({ success: true, message: "Product deleted successfully" });
    } catch (error: any) {
        console.error("DELETE Product Error:", error);
        return NextResponse.json(
            { error: "Failed to delete product", details: error.message },
            { status: 500 }
        );
    }
}
