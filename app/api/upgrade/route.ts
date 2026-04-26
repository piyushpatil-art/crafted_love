import { NextResponse } from "next/server";
import { auth } from "@/auth";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";

export const dynamic = "force-dynamic";

export async function GET() {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json({ error: "You must be logged in first!" }, { status: 401 });
        }

        await dbConnect();

        // Find the logged-in user and upgrade them to admin
        const user = await User.findByIdAndUpdate(
            session.user.id,
            { role: "admin" },
            { new: true }
        );

        if (!user) {
            return NextResponse.json({ error: "User not found in database!" }, { status: 404 });
        }

        return NextResponse.json({
            message: "✅ Successfully upgraded to Admin! Please log out of the website and log back in, then go to /admin",
            user: { email: user.email, role: user.role }
        });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
