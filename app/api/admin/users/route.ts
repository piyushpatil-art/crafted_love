import { NextResponse, NextRequest } from "next/server";
import { auth } from "@/auth";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import Order from "@/models/Order";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    // Check admin authorization
    const session = await auth();
    if ((session?.user as any)?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "all"; // all, active, blocked
    const page = parseInt(searchParams.get("page") || "1");
    const limit = 10;
    const skip = (page - 1) * limit;

    // Build filter query
    const filter: any = {};

    console.log("🔍 [GET /api/admin/users] Filter params:", { search, status, page, limit, skip });

    // Search by name or phone
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
    }

    // Filter by status
    if (status === "active") {
      // Active users: not blocked AND user role (handle existing docs without isBlocked)
      filter.$and = [
        { $or: [{ isBlocked: false }, { isBlocked: { $exists: false } }] },
        { role: "user" }
      ];
      console.log("📋 [GET /api/admin/users] Applied ACTIVE filter");
    } else if (status === "blocked") {
      filter.isBlocked = true;
      console.log("📋 [GET /api/admin/users] Applied BLOCKED filter");
    } else {
      console.log("📋 [GET /api/admin/users] No status filter (all users)");
    }

    console.log("🔍 [GET /api/admin/users] MongoDB filter query:", JSON.stringify(filter));

    // Get users with pagination
    const users = await User.find(filter)
      .select("-password -wishlist")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    console.log("✅ [GET /api/admin/users] Retrieved users count:", users.length);
    users.forEach((user: any, index: number) => {
      console.log(`   User ${index + 1}:`, {
        name: user.name,
        email: user.email,
        isBlocked: user.isBlocked,
        isBlockedType: typeof user.isBlocked,
      });
    });

    // Get total count for pagination
    const total = await User.countDocuments(filter);
    console.log("📊 [GET /api/admin/users] Total documents matching filter:", total);

    // Enrich users with order stats
    const enrichedUsers = await Promise.all(
      users.map(async (user: any) => {
        // Get all orders for this user
        const orders = await Order.find({ userId: user._id }).lean();

        // Calculate stats
        const ordersCount = orders.length;
        const totalSpent = orders.reduce((sum, order: any) => sum + order.totalAmount, 0);
        const lastOrder = orders.length > 0 ? orders[orders.length - 1].createdAt : null;

        return {
          ...user,
          isBlocked: user.isBlocked ?? false, // Default to false if not set
          ordersCount,
          totalSpent,
          lastOrderDate: lastOrder,
        };
      })
    );

    return NextResponse.json({
      users: enrichedUsers,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 }
    );
  }
}

// PUT endpoint to update user status
export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    console.log("🔍 [PUT /api/admin/users] Session:", session?.user);
    
    if (!session?.user || (session?.user as any)?.role !== "admin") {
      console.log("❌ [PUT /api/admin/users] Unauthorized - not admin");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    console.log("✓ [PUT /api/admin/users] Database connected");

    let body;
    try {
      body = await request.json();
    } catch (parseError) {
      console.error("❌ [PUT /api/admin/users] Failed to parse JSON body:", parseError);
      return NextResponse.json(
        { error: "Invalid JSON in request body" },
        { status: 400 }
      );
    }
    
    console.log("📥 [PUT /api/admin/users] Request body:", body);
    console.log("📥 [PUT /api/admin/users] Body keys:", Object.keys(body || {}));
    
    const { userId, isBlocked } = body || {};

    // Validate inputs
    if (!userId) {
      console.log("❌ [PUT /api/admin/users] Missing userId");
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );
    }

    if (typeof isBlocked !== "boolean") {
      console.log("❌ [PUT /api/admin/users] isBlocked is not boolean:", typeof isBlocked);
      return NextResponse.json(
        { error: "isBlocked must be a boolean" },
        { status: 400 }
      );
    }

    console.log(`🔄 [PUT /api/admin/users] Updating user ${userId} - isBlocked: ${isBlocked}`);

    // Get user BEFORE update to compare
    const userBefore = await User.findById(userId).select("-password -wishlist");
    console.log("📊 [PUT /api/admin/users] User BEFORE update:", {
      _id: userBefore?._id,
      name: userBefore?.name,
      isBlocked: userBefore?.isBlocked,
      isBlockedType: typeof userBefore?.isBlocked,
      existsInDB: !!userBefore,
    });

    // Update user in database
    console.log("💾 [PUT /api/admin/users] Executing findByIdAndUpdate with:", {
      userId,
      userIdType: typeof userId,
      updateData: { isBlocked },
      isBlockedType: typeof isBlocked,
      options: { new: true },
    });

    let updatedUser;
    try {
      updatedUser = await User.findByIdAndUpdate(
        userId,
        { isBlocked: isBlocked },
        { new: true }
      ).select("-password -wishlist");
      console.log("💾 [PUT /api/admin/users] findByIdAndUpdate completed, returned object exists:", !!updatedUser);
    } catch (updateError) {
      console.error("❌ [PUT /api/admin/users] findByIdAndUpdate threw an error:", updateError);
      throw updateError;
    }

    if (!updatedUser) {
      console.log("❌ [PUT /api/admin/users] User not found after update:", userId);
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    console.log("✓ [PUT /api/admin/users] findByIdAndUpdate returned:", {
      _id: updatedUser._id,
      _idType: typeof updatedUser._id,
      name: updatedUser.name,
      isBlocked: updatedUser.isBlocked,
      isBlockedType: typeof updatedUser.isBlocked,
    });

    // Verify the update actually persisted in database - use a fresh query
    console.log("🔐 [PUT /api/admin/users] VERIFICATION: Fetching user again from DB with fresh connection...");
    
    // Small delay to ensure database sync (MongoDB write acknowledgment)
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const verificationUser = await User.findById(userId).select("-password -wishlist").lean();
    console.log("🔐 [PUT /api/admin/users] Verification fetch result:", {
      _id: verificationUser?._id,
      name: verificationUser?.name,
      isBlocked: verificationUser?.isBlocked,
      isBlockedType: typeof verificationUser?.isBlocked,
      valueMatches: verificationUser?.isBlocked === isBlocked,
    });

    // Critical: Check if update actually persisted
    if (verificationUser?.isBlocked !== isBlocked) {
      console.error("🚨 [PUT /api/admin/users] CRITICAL: Update failed to persist in database!");
      console.error("   Expected isBlocked:", isBlocked, `(type: ${typeof isBlocked})`);
      console.error("   Actual in DB:", verificationUser?.isBlocked, `(type: ${typeof verificationUser?.isBlocked})`);
    } else {
      console.log("✅ [PUT /api/admin/users] VERIFIED: Update persisted successfully in DB");
    }

    return NextResponse.json({ 
      success: true,
      user: updatedUser,
      verified: verificationUser?.isBlocked === isBlocked,
    });
  } catch (error) {
    console.error("❌ [PUT /api/admin/users] Error:", error);
    return NextResponse.json(
      { error: "Failed to update user", details: (error as any).message },
      { status: 500 }
    );
  }
}
