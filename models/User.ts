import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAddress {
    address?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
}

export interface IUser extends Document {
    name: string;
    email: string;
    password?: string;
    image?: string;
    phone?: string;
    address?: IAddress;
    role: "user" | "admin";
    wishlist: mongoose.Types.ObjectId[];
    emailVerified?: Date | null;
    isBlocked: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
    {
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true,
            maxlength: [60, "Name cannot exceed 60 characters"],
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
        },
        password: {
            type: String,
            select: false, // don't return password by default
        },
        image: {
            type: String,
            default: "",
        },
        phone: {
            type: String,
            default: "",
        },
        address: {
            address: { type: String, default: "" },
            city: { type: String, default: "" },
            state: { type: String, default: "" },
            postalCode: { type: String, default: "" },
            country: { type: String, default: "" },
        },
        role: {
            type: String,
            enum: ["user", "admin"],
            default: "user",
        },
        wishlist: [
            {
                type: Schema.Types.ObjectId,
                ref: "Product",
            },
        ],
        emailVerified: {
            type: Date,
            default: null,
        },
        isBlocked: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

const User: Model<IUser> =
    mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default User;
