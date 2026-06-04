import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { auth } from "@/auth";
import { checkUserBlockedWithEmail, rejectBlockedUser } from "@/lib/authHelpers";

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // ✅ CHECK IF USER IS BLOCKED
        const blockedCheck = await checkUserBlockedWithEmail(session.user.email || "");
        if (blockedCheck.isBlocked) {
            console.log("🚫 [CHECKOUT] Blocked user attempted to create payment intent");
            return rejectBlockedUser();
        }

        const { amount } = await req.json();

        if (!amount || amount < 1) {
            return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
        }

        // Create an order inside Razorpay (amount must be in smallest currency unit, i.e., paise)
        const options = {
            amount: Math.round(amount * 100), 
            currency: "INR",
            receipt: `rcpt_${Date.now()}_${session.user.id.substring(0, 5)}`,
        };

        const order = await razorpay.orders.create(options);
        return NextResponse.json(order);

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
