import { NextResponse } from "next/server";
import crypto from "crypto";
import { auth } from "@/auth";
import dbConnect from "@/lib/mongodb";
import Order from "@/models/Order";
import { checkUserBlockedWithEmail, rejectBlockedUser } from "@/lib/authHelpers";

export async function POST(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // ✅ CHECK IF USER IS BLOCKED
        const blockedCheck = await checkUserBlockedWithEmail(session.user.email || "");
        if (blockedCheck.isBlocked) {
            console.log("🚫 [CHECKOUT] Blocked user attempted to checkout");
            return rejectBlockedUser();
        }

        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, cartItems, shippingAddress, totalAmount } = await req.json();

        // 1. Verify the cryptographic signature natively on the server
        const secret = process.env.RAZORPAY_KEY_SECRET!;
        const generated_signature = crypto
            .createHmac("sha256", secret)
            .update(razorpay_order_id + "|" + razorpay_payment_id)
            .digest("hex");

        if (generated_signature !== razorpay_signature) {
            return NextResponse.json({ error: "Payment verification failed. Invalid signature." }, { status: 400 });
        }

        // 2. Payment is legitimate. Connect to DB and save the order.
        await dbConnect();
        
        // Format incoming cart items to match the mongoose nested schema
        const formattedItems = cartItems.map((item: any) => ({
            productId: item.id,
            name: item.name || "Boutique Item",
            image: item.image,
            price: item.price,
            quantity: item.quantity,
            selectedFinish: item.finish
        }));

        const formattedAddress = {
            fullName: shippingAddress.fullName,
            address: shippingAddress.addressLine,
            city: shippingAddress.city,
            state: shippingAddress.state,
            postalCode: shippingAddress.pinCode,
            country: "India",
            phone: shippingAddress.phone
        };

        const newOrder = await Order.create({
            userId: session.user.id,
            items: formattedItems,
            totalAmount: totalAmount,
            status: "processing", // must be lowercase for ENUM matching
            shippingAddress: formattedAddress,
            paymentId: razorpay_payment_id
        });

        return NextResponse.json({ success: true, orderId: newOrder._id });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
