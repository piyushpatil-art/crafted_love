import { NextResponse } from "next/server";
import { auth } from "@/auth";
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";
import { checkUserBlockedWithEmail, rejectBlockedUser } from "@/lib/authHelpers";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // ✅ CHECK IF USER IS BLOCKED
        const blockedCheck = await checkUserBlockedWithEmail(session.user.email || "");
        if (blockedCheck.isBlocked) {
            console.log("🚫 [ORDERS] Blocked user attempted to fetch orders");
            return rejectBlockedUser();
        }

        const { searchParams } = new URL(req.url);
        const limitStr = searchParams.get("limit");
        const limit = limitStr ? parseInt(limitStr) : 0;
        const userId = searchParams.get("userId");

        await dbConnect();
        
        // If userId is provided (admin fetching user orders), use that; otherwise use authenticated user's ID
        const queryUserId = userId || session.user.id;
        let query = Order.find({ userId: queryUserId }).sort({ createdAt: -1 });
        
        if (limit > 0) {
            query = query.limit(limit);
        }

        const rawOrders = await query.exec();
        return NextResponse.json({ orders: rawOrders });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
