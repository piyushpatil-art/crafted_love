import { auth } from "@/auth";
import dbConnect from "@/lib/mongodb";
import Review from "@/models/Review";
import User from "@/models/User";
import { NextResponse } from "next/server";

/**
 * PATCH /api/admin/reviews/[reviewId]
 * Update review visibility
 * Body: { visibility: "visible" | "hidden" }
 */
export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ reviewId: string }> }
) {
    try {
        const session = await auth();

        // ✅ Admin authorization check
        if (!session?.user?.id) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const { reviewId } = await params;

        await dbConnect();

        // Check if user is admin
        const user = await User.findById(session.user.id);
        if (user?.role !== "admin") {
            return NextResponse.json(
                { error: "Forbidden - Admin access required" },
                { status: 403 }
            );
        }

        const { visibility } = await request.json();

        if (!["visible", "hidden"].includes(visibility)) {
            return NextResponse.json(
                { error: "Invalid visibility status" },
                { status: 400 }
            );
        }

        const review = await Review.findByIdAndUpdate(
            reviewId,
            { visibility },
            { new: true }
        ).populate({
            path: "userId",
            select: "name email image",
        }).populate({
            path: "productId",
            select: "name slug images",
        });

        if (!review) {
            return NextResponse.json(
                { error: "Review not found" },
                { status: 404 }
            );
        }

        console.log("✅ [ADMIN-REVIEWS-PATCH] Visibility updated:", {
            reviewId,
            visibility,
            adminId: session.user.id,
        });

        return NextResponse.json({
            message: "Review visibility updated",
            review,
        });
    } catch (error) {
        console.error("❌ [ADMIN-REVIEWS-PATCH] Error:", error);
        return NextResponse.json(
            { error: "Failed to update review" },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/admin/reviews/[reviewId]
 * Delete a review
 */
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ reviewId: string }> }
) {
    try {
        const session = await auth();

        // ✅ Admin authorization check
        if (!session?.user?.id) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const { reviewId } = await params;

        await dbConnect();

        // Check if user is admin
        const user = await User.findById(session.user.id);
        if (user?.role !== "admin") {
            return NextResponse.json(
                { error: "Forbidden - Admin access required" },
                { status: 403 }
            );
        }

        const review = await Review.findByIdAndDelete(reviewId);

        if (!review) {
            return NextResponse.json(
                { error: "Review not found" },
                { status: 404 }
            );
        }

        console.log("✅ [ADMIN-REVIEWS-DELETE] Review deleted:", {
            reviewId,
            adminId: session.user.id,
        });

        return NextResponse.json({
            message: "Review deleted successfully",
        });
    } catch (error) {
        console.error("❌ [ADMIN-REVIEWS-DELETE] Error:", error);
        return NextResponse.json(
            { error: "Failed to delete review" },
            { status: 500 }
        );
    }
}
