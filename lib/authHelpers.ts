import { auth } from "@/auth";
import { NextResponse } from "next/server";
import dbConnect from "./mongodb";
import User from "@/models/User";

/**
 * Check if user is blocked given a session and email
 * Pass these instead of calling auth() again to avoid double-calls
 */
export async function checkUserBlockedWithEmail(email: string) {
  try {
    if (!email) {
      return { isBlocked: false, user: null };
    }

    await dbConnect();

    // Fetch latest user data from database to check current blocked status
    const user = await User.findOne({ email }).select("isBlocked role");

    if (!user) {
      console.log("❌ [API] User not found in database:", email);
      return { isBlocked: false, user: null };
    }

    if (user.isBlocked === true) {
      console.log("🚫 [API] Access denied - user is blocked:", {
        email: email,
        isBlocked: user.isBlocked,
      });
      return { isBlocked: true, user };
    }

    console.log("✅ [API] User access check passed:", {
      email: email,
      isBlocked: user.isBlocked,
      role: user.role,
    });

    return { isBlocked: false, user };
  } catch (error) {
    console.error("❌ [API] Error checking user blocked status:", error);
    // Return false to allow the request (don't block on error)
    return { isBlocked: false, user: null };
  }
}

/**
 * Reject blocked users from API routes with 403 Forbidden
 */
export function rejectBlockedUser() {
  console.log("🚫 [API] Rejecting request from blocked user - 403 Forbidden");
  return NextResponse.json(
    { error: "Your account has been blocked. Please contact support." },
    { status: 403 }
  );
}
