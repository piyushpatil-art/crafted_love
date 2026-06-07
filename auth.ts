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
                    "+password isBlocked"
                );

                console.log("🔍 [AUTH-AUTHORIZE] Database query result:", {
                    email: credentials.email,
                    userFound: !!user,
                    isBlocked: user?.isBlocked,
                });

                if (!user || !user.password) {
                    console.log("❌ [AUTH-AUTHORIZE] No account found for:", credentials.email);
                    throw new Error("No account found with this email");
                }

                const isValid = await bcrypt.compare(
                    credentials.password as string,
                    user.password
                );

                if (!isValid) {
                    console.log("❌ [AUTH-AUTHORIZE] Invalid password for:", credentials.email);
                    throw new Error("Invalid password");
                }

                // ✅ NOTE: Blocked user check moved to signIn callback and custom API
                // to ensure proper error message handling

                console.log("✅ [AUTH-AUTHORIZE] Login passed all checks:", credentials.email);

                return {
                    id: (user._id as any).toString(),
                    name: user.name,
                    email: user.email,
                    image: user.profileImage || (user as any).image || "",
                    profileImage: user.profileImage || "",
                    role: user.role,
                    isBlocked: user.isBlocked,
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
            console.log("🔐 [JWT-CALLBACK] Called with:", {
                hasTrigger: !!trigger,
                trigger,
                hasUser: !!user,
                userId: user?.id,
                hasToken: !!token,
                tokenId: token.id,
            });

            // When user logs in (user object received from Credentials authorize)
            if (user && user.id) {
                console.log("✅ [JWT-CALLBACK] User logged in via Credentials, fetching full data:", {
                    userId: user.id,
                    userIsBlocked: user.isBlocked,
                });

                try {
                    await dbConnect();
                    const dbUser = await User.findById(user.id).select("email name role isBlocked profileImage");
                    
                    if (dbUser) {
                        token.id = user.id;
                        token.email = dbUser.email;
                        token.name = dbUser.name;
                        token.role = dbUser.role || "user";
                        token.isBlocked = dbUser.isBlocked || false;
                        token.picture = dbUser.profileImage || "";
                        
                        console.log("✅ [JWT-CALLBACK] Token updated from DB:", {
                            email: token.email,
                            role: token.role,
                            isBlocked: token.isBlocked,
                        });
                    } else {
                        // Fallback if user not found
                        token.id = user.id;
                        token.isBlocked = user.isBlocked || false;
                        console.log("⚠️ [JWT-CALLBACK] User not found in DB, using fallback:", {
                            id: user.id,
                            isBlocked: token.isBlocked,
                        });
                    }
                } catch (error) {
                    console.error("❌ [JWT-CALLBACK] Error fetching user from DB:", error);
                    token.id = user.id;
                    token.isBlocked = user.isBlocked || false;
                }
            }

            if (trigger === "update" && session) {
                console.log("🔄 [JWT-CALLBACK] Session update triggered");
                token.name = session.name;
                token.picture = session.image;
            }

            // When token is used after login or refresh, check if user was blocked
            if (token.id && !user) {
                try {
                    await dbConnect();
                    const freshUser = await User.findById(token.id).select("isBlocked role email profileImage");

                    console.log("🔄 [JWT-CALLBACK] Refreshing user data:", {
                        id: token.id,
                        freshIsBlocked: freshUser?.isBlocked,
                        oldIsBlocked: token.isBlocked,
                    });

                    if (freshUser) {
                        token.isBlocked = freshUser.isBlocked || false;
                        token.role = freshUser.role || "user";
                        token.picture = freshUser.profileImage || "";
                        if (!token.email) {
                            token.email = freshUser.email;
                        }
                    }
                } catch (error) {
                    console.error("❌ [JWT-CALLBACK] Error refreshing from DB:", error);
                }
            }

            console.log("📤 [JWT-CALLBACK] Returning token:", {
                email: token.email,
                isBlocked: token.isBlocked,
                role: token.role,
            });

            return token;
        },

        async signIn({ user, account }) {
            console.log("🔑 [SIGNIN-CALLBACK] Called with:", {
                userEmail: user.email,
                provider: account?.provider,
                isGoogle: account?.provider === "google",
            });

            if (account?.provider === "google" && user.email) {
                await dbConnect();
                const existingUser = await User.findOne({ email: user.email }).select("_id isBlocked");
                
                console.log("👤 [SIGNIN-CALLBACK] Google OAuth - Database check:", {
                    email: user.email,
                    existingUserFound: !!existingUser,
                    existingUserIsBlocked: existingUser?.isBlocked,
                    existingUserIsBlockedType: typeof existingUser?.isBlocked,
                });

                // ✅ CHECK IF GOOGLE USER IS BLOCKED - DENY LOGIN
                if (existingUser?.isBlocked === true) {
                    console.log("🚫 [SIGNIN-CALLBACK] Google OAuth BLOCKED for:", { 
                        email: user.email, 
                        name: user.name, 
                        isBlocked: existingUser.isBlocked 
                    });
                    throw new Error("Your account has been blocked. Please contact support.");
                }
                
                if (!existingUser) {
                    console.log("✅ [SIGNIN-CALLBACK] Creating new Google user:", { email: user.email, name: user.name });
                    await User.create({
                        name: user.name || "User",
                        email: user.email,
                        image: user.image || "",
                        emailVerified: new Date(),
                        role: "user",
                        isBlocked: false,
                    });
                } else {
                    console.log("✅ [SIGNIN-CALLBACK] Existing Google user login:", { email: user.email, name: user.name, isBlocked: existingUser.isBlocked });
                }
            }

            console.log("✅ [SIGNIN-CALLBACK] Returning true");
            return true;
        },

        async session({ session, token }) {
            if (session.user) {
                session.user.id = token.id as string;
                (session.user as any).role = token.role as string;
                (session.user as any).isBlocked = token.isBlocked as boolean;
                (session.user as any).profileImage = token.picture as string;
            }
            return session;
        },
    },
    secret: process.env.NEXTAUTH_SECRET,
});
