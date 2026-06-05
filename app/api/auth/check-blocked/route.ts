import { auth } from "@/auth";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";

export async function POST(request: Request) {
    try {
        const { email, password } = await request.json();

        if (!email) {
            return Response.json(
                { blocked: false, error: "Email required" },
                { status: 400 }
            );
        }

        await dbConnect();
        const user = await User.findOne({ email }).select("isBlocked");

        if (!user) {
            return Response.json(
                { blocked: false, error: "User not found" },
                { status: 404 }
            );
        }

        console.log("🔍 [CHECK-BLOCKED] Email:", email, "isBlocked:", user.isBlocked);

        return Response.json(
            { 
                blocked: user.isBlocked === true,
                email
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("❌ [CHECK-BLOCKED] Error:", error);
        return Response.json(
            { blocked: false, error: "Server error" },
            { status: 500 }
        );
    }
}
