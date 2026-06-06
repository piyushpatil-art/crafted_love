import { NextResponse } from "next/server";
import { auth } from "@/auth";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";

export async function POST(req: Request) {
    try {
        const session = await auth();

        if (!session?.user?.email) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const { name } = await req.json();

        if (!name || name.trim().length === 0) {
            return NextResponse.json(
                { error: "Name is required" },
                { status: 400 }
            );
        }

        if (name.length > 60) {
            return NextResponse.json(
                { error: "Name cannot exceed 60 characters" },
                { status: 400 }
            );
        }

        await dbConnect();

        const user = await User.findOneAndUpdate(
            { email: session.user.email },
            { name: name.trim() },
            { new: true }
        ).select("-password");

        if (!user) {
            return NextResponse.json(
                { error: "User not found" },
                { status: 404 }
            );
        }

        return NextResponse.json(
            {
                success: true,
                message: "Profile updated successfully",
                user: {
                    name: user.name,
                    email: user.email,
                    profileImage: user.profileImage,
                },
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Update profile error:", error);
        return NextResponse.json(
            { error: "Something went wrong" },
            { status: 500 }
        );
    }
}
