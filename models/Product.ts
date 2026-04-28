import mongoose, { Schema, Document, Model } from "mongoose";

export interface IRating {
    userId: mongoose.Types.ObjectId;
    score: number;
}

export interface IProduct extends Document {
    name: string;
    slug: string;
    description: string;
    price: number;
    images: string[];
    category: string;
    stock: number;
    ratings: IRating[];
    badge?: string;
    averageRating: number;
    reviewCount: number;
    freeShippingOver?: number;
    finishes: { name: string; hex: string }[];
    maker?: {
        name: string;
        title: string;
        avatar: string;
        quote: string;
        gallery: string[];
    };
    customizable: boolean;
    tags: string[];
    isFeaturedHero?: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
    {
        name: {
            type: String,
            required: [true, "Product name is required"],
            trim: true,
        },
        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        description: {
            type: String,
            required: [true, "Description is required"],
        },
        price: {
            type: Number,
            required: [true, "Price is required"],
            min: [0, "Price must be positive"],
        },
        images: {
            type: [String],
            default: [],
        },
        category: {
            type: String,
            required: [true, "Category is required"],
            trim: true,
        },
        stock: {
            type: Number,
            default: 0,
            min: [0, "Stock cannot be negative"],
        },
        ratings: [
            {
                userId: { type: Schema.Types.ObjectId, ref: "User" },
                score: { type: Number, min: 1, max: 5 },
            },
        ],
        badge: { type: String },
        averageRating: { type: Number, default: 0 },
        reviewCount: { type: Number, default: 0 },
        freeShippingOver: { type: Number },
        finishes: [
            {
                name: { type: String },
                hex: { type: String },
            },
        ],
        maker: {
            name: { type: String },
            title: { type: String },
            avatar: { type: String },
            quote: { type: String },
            gallery: [{ type: String }],
        },
        customizable: {
            type: Boolean,
            default: false,
        },
        tags: {
            type: [String],
            default: [],
        },
        isFeaturedHero: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

const Product: Model<IProduct> =
    mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);

export default Product;
