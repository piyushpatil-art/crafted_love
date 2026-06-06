import { NextResponse } from "next/server";
import { auth } from "@/auth";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import mongoose from "mongoose";

export async function PUT(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();

        if (!session?.user?.email) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const { id } = await params;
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

        const address = user.addresses.find((addr) => addr._id?.toString() === id);

        if (!address) {
            return NextResponse.json(
                { error: "Address not found" },
                { status: 404 }
            );
        }

        // If setting this as default, unset all others
        if (isDefault) {
            user.addresses.forEach((addr) => {
                addr.isDefault = false;
            });
            address.isDefault = true;
        }

        address.fullName = fullName.trim();
        address.phone = phone.trim();
        address.addressLine1 = addressLine1.trim();
        address.addressLine2 = addressLine2?.trim() || "";
        address.city = city.trim();
        address.state = state.trim();
        address.pincode = pincode.trim();
        address.country = country?.trim() || "India";

        await user.save();

        return NextResponse.json(
            {
                success: true,
                message: "Address updated successfully",
                address,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Update address error:", error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json(
            { error: `Something went wrong: ${errorMessage}` },
            { status: 500 }
        );
    }
}

export async function DELETE(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();

        if (!session?.user?.email) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const { id } = await params;

        await dbConnect();

        const user = await User.findOne({ email: session.user.email });

        if (!user) {
            return NextResponse.json(
                { error: "User not found" },
                { status: 404 }
            );
        }

        const addressIndex = user.addresses.findIndex((addr) => addr._id?.toString() === id);

        if (addressIndex === -1) {
            return NextResponse.json(
                { error: "Address not found" },
                { status: 404 }
            );
        }

        const wasDefault = user.addresses[addressIndex].isDefault;
        user.addresses.splice(addressIndex, 1);

        // If deleted address was default and there are other addresses, set first as default
        if (wasDefault && user.addresses.length > 0) {
            user.addresses[0].isDefault = true;
        }

        await user.save();

        return NextResponse.json(
            {
                success: true,
                message: "Address deleted successfully",
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Delete address error:", error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json(
            { error: `Something went wrong: ${errorMessage}` },
            { status: 500 }
        );
    }
}
