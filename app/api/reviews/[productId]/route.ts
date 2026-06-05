import dbConnect from "@/lib/mongodb";
import Review from "@/models/Review";
import Product from "@/models/Product";

/**
 * GET /api/reviews/[productId]
 * Get all reviews for a product
 * 
 * Returns: { reviews, stats: { averageRating, totalReviews, distribution } }
 */
export async function GET(
    request: Request,
    { params }: { params: Promise<{ productId: string }> }
) {
    try {
        const { productId } = await params;

        if (!productId) {
            return Response.json(
                { error: "Product ID required" },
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

        // ✅ Fetch all VISIBLE reviews for the product with user info
        const reviews = await Review.find({ productId: actualProductId, visibility: "visible" })
            .populate({
                path: "userId",
                select: "name image email",
            })
            .sort({ createdAt: -1 })
            .lean();

        // ✅ Calculate statistics
        const totalReviews = reviews.length;
        const averageRating = totalReviews > 0
            ? (reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / totalReviews)
            : 0;

        // ✅ Calculate rating distribution
        const distribution = {
            5: 0,
            4: 0,
            3: 0,
            2: 0,
            1: 0,
        };

        reviews.forEach((review: any) => {
            const rating = Math.floor(review.rating);
            if (rating >= 1 && rating <= 5) {
                distribution[rating as keyof typeof distribution]++;
            }
        });

        // Convert to percentages
        const distributionPercent = totalReviews > 0
            ? {
                5: Math.round((distribution[5] / totalReviews) * 100),
                4: Math.round((distribution[4] / totalReviews) * 100),
                3: Math.round((distribution[3] / totalReviews) * 100),
                2: Math.round((distribution[2] / totalReviews) * 100),
                1: Math.round((distribution[1] / totalReviews) * 100),
            }
            : { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

        console.log("✅ [REVIEWS-GET] Fetched reviews for product:", {
            productId,
            totalReviews,
            averageRating: averageRating.toFixed(2),
        });

        return Response.json(
            {
                reviews: reviews.map((review: any) => ({
                    _id: review._id,
                    rating: review.rating,
                    comment: review.comment,
                    createdAt: review.createdAt,
                    user: review.userId ? {
                        name: review.userId.name,
                        image: review.userId.image,
                        email: review.userId.email,
                    } : null,
                })),
                stats: {
                    averageRating: parseFloat(averageRating.toFixed(2)),
                    totalReviews,
                    distribution: distributionPercent,
                },
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("❌ [REVIEWS-GET] Error:", error);
        return Response.json(
            { error: "Failed to fetch reviews" },
            { status: 500 }
        );
    }
}
