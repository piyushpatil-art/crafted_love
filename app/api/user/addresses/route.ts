import { NextResponse } from "next/server";
import { auth } from "@/auth";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";

export async function GET(req: Request) {
    try {
        const session = await auth();

        if (!session?.user?.email) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        await dbConnect();

        const user = await User.findOne({ email: session.user.email }).select("addresses");

        if (!user) {
            return NextResponse.json(
                { error: "User not found" },
                { status: 404 }
            );
        }

        return NextResponse.json(
            {
                success: true,
                addresses: user.addresses || [],
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Get addresses error:", error);
        return NextResponse.json(
            { error: "Something went wrong" },
            { status: 500 }
        );
    }
}

export async function POST(req: Request) {
    try {
        const session = await auth();

        if (!session?.user?.email) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const { fullName, phone, addressLine1, addressLine2, city, state, pincode, country, isDefault } = await req.json();

        // Validation
        if (!fullName || !phone || !addressLine1 || !city || !state || !pincode) {
            return NextResponse.json(
                { error: "All required fields must be filled" },
                { status: 400 }
            );
        }

        await dbConnect();

        const user = await User.findOne({ email: session.user.email });

        if (!user) {
            return NextResponse.json(
                { error: "User not found" },
                { status: 404 }
            );
        }

        // Initialize addresses if it doesn't exist (for existing users)
        if (!user.addresses) {
            user.addresses = [];
        }

        // If this is the first address or if isDefault is true, set it as default
        const shouldBeDefault = isDefault || user.addresses.length === 0;

        // If setting this as default, unset all others
        if (shouldBeDefault && user.addresses.length > 0) {
            user.addresses.forEach((addr) => {
                addr.isDefault = false;
            });
        }

        const newAddress = {
            fullName: fullName.trim(),
            phone: phone.trim(),
            addressLine1: addressLine1.trim(),
            addressLine2: addressLine2?.trim() || "",
            city: city.trim(),
            state: state.trim(),
            pincode: pincode.trim(),
            country: country?.trim() || "India",
            isDefault: shouldBeDefault,
            createdAt: new Date(),
        };

        user.addresses.push(newAddress as any);
        await user.save();

        return NextResponse.json(
            {
                success: true,
                message: "Address added successfully",
                address: newAddress,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Add address error:", error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json(
            { error: `Something went wrong: ${errorMessage}` },
            { status: 500 }
        );
    }
}
