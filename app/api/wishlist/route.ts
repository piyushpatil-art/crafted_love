import { NextResponse } from "next/server";
import { auth } from "@/auth";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import Product from "@/models/Product";
import mongoose from "mongoose";
import { checkUserBlockedWithEmail, rejectBlockedUser } from "@/lib/authHelpers";

export const dynamic = "force-dynamic";

// GET: Fetch user's wishlist
export async function GET() {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // ✅ CHECK IF USER IS BLOCKED
        const blockedCheck = await checkUserBlockedWithEmail(session.user.email || "");
        if (blockedCheck.isBlocked) {
            return rejectBlockedUser();
        }

        await dbConnect();
        const user = await User.findById(session.user.id).populate("wishlist");

        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        return NextResponse.json(user.wishlist);
    } catch (error) {
        console.error("GET Wishlist Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

// POST: Add or Remove item from wishlist
export async function POST(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // ✅ CHECK IF USER IS BLOCKED
        const blockedCheck = await checkUserBlockedWithEmail(session.user.email || "");
        if (blockedCheck.isBlocked) {
            return rejectBlockedUser();
        }

        const { productId, action } = await req.json();

        if (!productId || !action || !["add", "remove"].includes(action)) {
            return NextResponse.json({ error: "Invalid request data" }, { status: 400 });
        }

        await dbConnect();
        
        // Ensure product exists
        let product;
        if (mongoose.isValidObjectId(productId)) {
            product = await Product.findById(productId);
        } else {
            product = await Product.findOne({ slug: productId });
        }

        if (!product) {
            return NextResponse.json({ error: "Product not found" }, { status: 404 });
        }

        const user = await User.findById(session.user.id);
        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        let updatedWishlist;
        if (action === "add") {
            updatedWishlist = await User.findByIdAndUpdate(
                session.user.id,
                { $addToSet: { wishlist: product._id } }, // $addToSet prevents duplicates
                { new: true }
            );
        } else {
            updatedWishlist = await User.findByIdAndUpdate(
                session.user.id,
                { $pull: { wishlist: product._id } },
                { new: true }
            );
        }

        return NextResponse.json({ success: true, wishlist: updatedWishlist?.wishlist });
    } catch (error) {
        console.error("POST Wishlist Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
