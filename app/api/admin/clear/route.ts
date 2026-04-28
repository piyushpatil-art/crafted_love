import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Product from "@/models/Product";

export const dynamic = "force-dynamic";

export async function GET() {
    try {
        await dbConnect();
        
        // Delete all products from the database
        const res = await Product.deleteMany({});

        return NextResponse.json({
            message: "✅ All demo products have been successfully deleted from your database!",
            deletedCount: res.deletedCount
        });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
