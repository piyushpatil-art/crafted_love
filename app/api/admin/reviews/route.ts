import { auth } from "@/auth";
import dbConnect from "@/lib/mongodb";
import Review from "@/models/Review";
import User from "@/models/User";
import Product from "@/models/Product";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/reviews
 * Fetch all reviews with optional filtering and search
 * Query params:
 * - search: search by customer name, product name, or review text
 * - rating: filter by rating (1-5)
 * - visibility: filter by visibility (visible/hidden)
 * - sortBy: sort field (createdAt, rating)
 * - sortOrder: asc or desc
 */
export async function GET(request: Request) {
    try {
        const session = await auth();
        
        // ✅ Admin authorization check
        if (!session?.user?.id) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        // Check if user is admin
        const user = await (await dbConnect(), User).findById(session.user.id);
        if (user?.role !== "admin") {
            return NextResponse.json(
                { error: "Forbidden - Admin access required" },
                { status: 403 }
            );
        }

        await dbConnect();

        const { searchParams } = new URL(request.url);
        const search = searchParams.get("search") || "";
        const rating = searchParams.get("rating");
        const visibility = searchParams.get("visibility");
        const sortBy = searchParams.get("sortBy") || "createdAt";
        const sortOrder = searchParams.get("sortOrder") === "asc" ? 1 : -1;

        // Build query
        let query: any = {};

        if (rating) {
            query.rating = parseInt(rating);
        }

        if (visibility && ["visible", "hidden"].includes(visibility)) {
            query.visibility = visibility;
        }

        // Handle search
        if (search.trim()) {
            const searchRegex = new RegExp(search.trim(), "i");
            
            // Search by customer name, product name, or review text
            const matchingUserIds = await User.find(
                { name: searchRegex },
                "_id"
            ).lean();

            const matchingProductIds = await Product.find(
                { name: searchRegex },
                "_id"
            ).lean();

            const userIds = matchingUserIds.map((u: any) => u._id);
            const productIds = matchingProductIds.map((p: any) => p._id);

            query.$or = [
                { userId: { $in: userIds } },
                { productId: { $in: productIds } },
                { comment: searchRegex },
            ];
        }

        // Fetch reviews with related data
        const reviews = await Review.find(query)
            .populate({
                path: "userId",
                select: "name email image",
            })
            .populate({
                path: "productId",
                select: "name slug images price",
            })
            .sort({ [sortBy]: sortOrder })
            .lean();

        console.log("✅ [ADMIN-REVIEWS-GET] Fetched reviews:", {
            count: reviews.length,
            search,
            rating,
            visibility,
        });

        return NextResponse.json({
            reviews: reviews.map((review: any) => ({
                _id: review._id,
                productId: review.productId._id,
                productName: review.productId.name,
                productSlug: review.productId.slug,
                productImage: review.productId.images?.[0],
                productPrice: review.productId.price,
                userId: review.userId._id,
                customerName: review.userId.name,
                customerEmail: review.userId.email,
                customerImage: review.userId.image,
                rating: review.rating,
                comment: review.comment,
                visibility: review.visibility,
                createdAt: review.createdAt,
            })),
            total: reviews.length,
        });
    } catch (error) {
        console.error("❌ [ADMIN-REVIEWS-GET] Error:", error);
        return NextResponse.json(
            { error: "Failed to fetch reviews" },
            { status: 500 }
        );
    }
}
