import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import authConfig from "./auth.config";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";

export const { handlers, auth, signIn, signOut } = NextAuth({
    ...authConfig,
    // Override the providers to add the authorize function
    // (which needs Mongoose + bcrypt — Node.js only)
    providers: [
        ...authConfig.providers.filter((p) => p.id !== "credentials"),
        Credentials({
            name: "credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    throw new Error("Please enter email and password");
                }

                await dbConnect();

                const user = await User.findOne({ email: credentials.email }).select(
                    "+password"
                );

                if (!user || !user.password) {
                    throw new Error("No account found with this email");
                }

                const isValid = await bcrypt.compare(
                    credentials.password as string,
                    user.password
                );

                if (!isValid) {
                    throw new Error("Invalid password");
                }

                return {
                    id: user._id.toString(),
                    name: user.name,
                    email: user.email,
                    image: user.image,
                    role: user.role,
                };
            },
        }),
    ],
    session: {
        strategy: "jwt",
    },
    callbacks: {
        ...authConfig.callbacks,
        async jwt({ token, user, trigger, session }) {
            if (user && user.email) {
                await dbConnect();
                // We always fetch the latest role from the database during token generation
                // This ensures Google OAuth logins and manual DB edits sync properly when logging back in
                const dbUser = await User.findOne({ email: user.email }).select("role _id");
                
                if (dbUser) {
                    token.id = dbUser._id.toString();
                    token.role = dbUser.role || "user";
                } else {
                    token.id = user.id;
                    token.role = (user as { role?: string }).role || "user";
                }

                token.name = user.name;
                token.email = user.email;
                token.picture = user.image;
            }
            if (trigger === "update" && session) {
                token.name = session.name;
                token.picture = session.image;
            }
            return token;
        },

        async signIn({ user, account }) {
            if (account?.provider === "google" && user.email) {
                await dbConnect();
                const existingUser = await User.findOne({ email: user.email });
                if (!existingUser) {
                    await User.create({
                        name: user.name || "User",
                        email: user.email,
                        image: user.image || "",
                        emailVerified: new Date(),
                        role: "user",
                    });
                }
            }
            return true;
        },
    },
    secret: process.env.NEXTAUTH_SECRET,
});
