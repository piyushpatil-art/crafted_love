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

            const protectedPaths = ["/cart", "/checkout", "/wishlist", "/orders"];
            const isProtected = protectedPaths.some((path) =>
                nextUrl.pathname.startsWith(path)
            );

            const isAdminPath = nextUrl.pathname.startsWith("/admin");

            const authPaths = ["/login", "/signup"];
            const isAuthPage = authPaths.some((path) =>
                nextUrl.pathname.startsWith(path)
            );

            // Redirect logged-in users away from auth pages
            if (isAuthPage && isLoggedIn) {
                return Response.redirect(new URL("/", nextUrl));
            }

            // Strict Role-Based Admin Protection
            if (isAdminPath) {
                const userRole = (auth?.user as { role?: string })?.role;
                if (!isLoggedIn) {
                    const loginUrl = new URL("/login", nextUrl);
                    loginUrl.searchParams.set("callbackUrl", nextUrl.pathname);
                    return Response.redirect(loginUrl);
                }
                if (userRole !== "admin") {
                    return Response.redirect(new URL("/", nextUrl));
                }
            }

            // Redirect unauthenticated users to login for protected routes
            if (isProtected && !isLoggedIn) {
                const loginUrl = new URL("/login", nextUrl);
                loginUrl.searchParams.set("callbackUrl", nextUrl.pathname);
                return Response.redirect(loginUrl);
            }

            return true;
        },
        session({ session, token }) {
            if (session.user) {
                session.user.id = token.id as string;
                (session.user as { role?: string }).role = token.role as string;
                session.user.name = token.name;
                session.user.email = token.email as string;
                session.user.image = token.picture as string;
            }
            return session;
        },
    },
} satisfies NextAuthConfig;
