import NextAuth from "next-auth";
import authConfig from "./auth.config";

// Middleware uses ONLY the lightweight auth config (no Mongoose/Node.js modules)
// This is required because middleware runs in the Edge runtime
export const { auth: middleware } = NextAuth(authConfig);

export default middleware;

export const config = {
    matcher: [
        // Match all paths except static files and API routes
        "/((?!api|_next/static|_next/image|favicon.ico).*)",
    ],
};
