import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";

/**
 * This config file is kept Edge-runtime safe (no Mongoose, no bcrypt).
 * It is imported by BOTH middleware.ts (Edge) and auth.ts (Node.js).
 *
 * The Credentials provider `authorize` function is defined in auth.ts
 * where Node.js APIs (Mongoose, bcrypt) are available.
 * Here we only declare the provider shape.
 */
export default {
    providers: [
        Google({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        }),
        Credentials({
            name: "credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            // authorize is intentionally omitted here.
            // It is overridden in auth.ts where Mongoose is available.
        }),
    ],
    pages: {
        signIn: "/login",
    },
    callbacks: {
        authorized({ auth, request: { nextUrl } }) {
            const isLoggedIn = !!auth?.user;
            const userIsBlocked = (auth?.user as { isBlocked?: boolean })?.isBlocked === true;

            console.log("🛂 [MIDDLEWARE] Request to:", {
                path: nextUrl.pathname,
                isLoggedIn,
                userEmail: auth?.user?.email,
                userIsBlocked,
                userIsBlockedValue: (auth?.user as { isBlocked?: boolean })?.isBlocked,
                userIsBlockedType: typeof (auth?.user as { isBlocked?: boolean })?.isBlocked,
            });

            const protectedPaths = ["/cart", "/checkout", "/wishlist", "/orders", "/settings", "/addresses"];
            const isProtected = protectedPaths.some((path) =>
                nextUrl.pathname.startsWith(path)
            );

            const isAdminPath = nextUrl.pathname.startsWith("/admin");

            const authPaths = ["/login", "/signup"];
            const isAuthPage = authPaths.some((path) =>
                nextUrl.pathname.startsWith(path)
            );

            // ✅ BLOCKED USER CHECK - Redirect to login with blocked message
            if (isLoggedIn && userIsBlocked) {
                console.log("🚫 [MIDDLEWARE] Blocked user detected at:", nextUrl.pathname, "- redirecting to login");
                const loginUrl = new URL("/login", nextUrl);
                loginUrl.searchParams.set("blocked", "true");
                return Response.redirect(loginUrl);
            }

            // Redirect logged-in users away from auth pages
            if (isAuthPage && isLoggedIn && !userIsBlocked) {
                console.log("↪️ [MIDDLEWARE] Logged-in user accessing auth page, redirecting to home");
                return Response.redirect(new URL("/", nextUrl));
            }

            // Strict Role-Based Admin Protection
            if (isAdminPath) {
                const userRole = (auth?.user as { role?: string })?.role;
                console.log("🔐 [MIDDLEWARE] Admin path detected:", {
                    path: nextUrl.pathname,
                    isLoggedIn,
                    userRole,
                });

                if (!isLoggedIn) {
                    console.log("❌ [MIDDLEWARE] Admin access denied - user not logged in");
                    const loginUrl = new URL("/login", nextUrl);
                    loginUrl.searchParams.set("callbackUrl", nextUrl.pathname);
                    return Response.redirect(loginUrl);
                }
                if (userRole !== "admin") {
                    console.log("❌ [MIDDLEWARE] Admin access denied - user role is:", userRole);
                    return Response.redirect(new URL("/", nextUrl));
                }
            }

            // Redirect unauthenticated users to login for protected routes
            if (isProtected && !isLoggedIn) {
                console.log("🔐 [MIDDLEWARE] Protected route access - user not logged in");
                const loginUrl = new URL("/login", nextUrl);
                loginUrl.searchParams.set("callbackUrl", nextUrl.pathname);
                return Response.redirect(loginUrl);
            }

            console.log("✅ [MIDDLEWARE] Authorization passed");
            return true;
        },
        session({ session, token }) {
            console.log("📋 [SESSION-CALLBACK] Called with:", {
                sessionUserEmail: session.user?.email,
                tokenEmail: token.email,
                tokenIsBlocked: token.isBlocked,
                tokenIsBlockedType: typeof token.isBlocked,
            });

            if (session.user) {
                session.user.id = token.id as string;
                (session.user as { role?: string }).role = token.role as string;
                (session.user as { isBlocked?: boolean }).isBlocked = token.isBlocked as boolean;
                session.user.name = token.name;
                session.user.email = token.email as string;
                session.user.image = token.picture as string;

                console.log("✅ [SESSION-CALLBACK] Session updated:", {
                    email: session.user.email,
                    isBlocked: (session.user as { isBlocked?: boolean }).isBlocked,
                    role: (session.user as { role?: string }).role,
                });
            }

            console.log("📤 [SESSION-CALLBACK] Returning session with user:", {
                email: session.user?.email,
                isBlocked: (session.user as { isBlocked?: boolean })?.isBlocked,
            });

            return session;
        },
    },
} satisfies NextAuthConfig;
