import { NextResponse } from "next/server";
import { auth } from "@/auth";
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const limitStr = searchParams.get("limit");
        const limit = limitStr ? parseInt(limitStr) : 0;

        await dbConnect();
        
        let query = Order.find({ userId: session.user.id }).sort({ createdAt: -1 }).populate("items.product");
        
        if (limit > 0) {
            query = query.limit(limit);
        }

        const rawOrders = await query.exec();
        return NextResponse.json(rawOrders);
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
