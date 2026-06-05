import { auth } from "@/auth";
import dbConnect from "@/lib/mongodb";
import Review from "@/models/Review";
import Product from "@/models/Product";
import User from "@/models/User";
import Order from "@/models/Order";

/**
 * POST /api/reviews
 * Submit a new review for a product
 * 
 * Body: { productId, rating, comment }
 * 
 * Validations:
 * - User must be logged in
 * - User must have purchased and received the product
 * - Only one review per user per product
 */
export async function POST(request: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return Response.json(
                { error: "Unauthorized - Please log in" },
                { status: 401 }
            );
        }

        const { productId, rating, comment } = await request.json();

        // Validate input
        if (!productId || !rating || !comment) {
            return Response.json(
                { error: "Missing required fields: productId, rating, comment" },
                { status: 400 }
            );
        }

        if (typeof rating !== "number" || rating < 1 || rating > 5) {
            return Response.json(
                { error: "Rating must be a number between 1 and 5" },
                { status: 400 }
            );
        }

        if (typeof comment !== "string" || comment.trim().length === 0 || comment.length > 500) {
            return Response.json(
                { error: "Comment must be 1-500 characters" },
                { status: 400 }
            );
        }

        await dbConnect();

        // ✅ Convert productId (slug) to actual MongoDB ObjectId
        const product = await Product.findOne({ slug: productId }).select("_id");
        
        if (!product) {
            return Response.json(
                { error: "Product not found" },
                { status: 404 }
            );
        }

        const actualProductId = product._id;

        // ✅ Check if user has purchased and received this product
        const order = await Order.findOne({
            userId: session.user.id,
            status: "delivered",
            "items.productId": productId,
        });

        if (!order) {
            return Response.json(
                { error: "You can only review products you have purchased and received" },
                { status: 403 }
            );
        }

        // ✅ Check for duplicate review
        const existingReview = await Review.findOne({
            productId: actualProductId,
            userId: session.user.id,
        });

        if (existingReview) {
            return Response.json(
                { error: "You have already reviewed this product" },
                { status: 409 }
            );
        }

        // ✅ Create review
        const review = await Review.create({
            productId: actualProductId,
            userId: session.user.id,
            rating,
            comment: comment.trim(),
        });

        console.log("✅ [REVIEWS-API] Review created:", {
            productSlug: productId,
            productId: actualProductId,
            userId: session.user.id,
            rating,
            reviewId: review._id,
        });

        return Response.json(
            {
                message: "Review submitted successfully",
                review: {
                    _id: review._id,
                    productId: review.productId,
                    rating: review.rating,
                    comment: review.comment,
                    createdAt: review.createdAt,
                },
            },
            { status: 201 }
        );
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        console.error("❌ [REVIEWS-API] Error:", errorMessage, error);
        return Response.json(
            { error: `Failed to submit review: ${errorMessage}` },
            { status: 500 }
        );
    }
}
