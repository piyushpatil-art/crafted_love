import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAddress {
    _id?: mongoose.Types.ObjectId;
    fullName: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
    isDefault: boolean;
    createdAt?: Date;
}

export interface IUser extends Document {
    name: string;
    email: string;
    password?: string;
    profileImage?: string;
    phone?: string;
    addresses: IAddress[];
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
        profileImage: {
            type: String,
            default: "",
        },
        phone: {
            type: String,
            default: "",
        },
        addresses: [
            {
                fullName: {
                    type: String,
                    required: true,
                    trim: true,
                },
                phone: {
                    type: String,
                    required: true,
                    trim: true,
                },
                addressLine1: {
                    type: String,
                    required: true,
                    trim: true,
                },
                addressLine2: {
                    type: String,
                    default: "",
                    trim: true,
                },
                city: {
                    type: String,
                    required: true,
                    trim: true,
                },
                state: {
                    type: String,
                    required: true,
                    trim: true,
                },
                pincode: {
                    type: String,
                    required: true,
                    trim: true,
                },
                country: {
                    type: String,
                    required: true,
                    default: "India",
                    trim: true,
                },
                isDefault: {
                    type: Boolean,
                    default: false,
                },
                createdAt: {
                    type: Date,
                    default: Date.now,
                },
            },
        ],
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
