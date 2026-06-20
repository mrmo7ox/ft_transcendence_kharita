import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { cookies } from "next/headers";

export async function middleware(request: NextRequest) {
    const path = request.nextUrl.pathname;
	const cookieStore = await cookies();
	const token = cookieStore.get("auth-token");
	const isAuthenticated = !!token; 

    const protectedRoutes = ["/profile", "/quiz", "/logout"];
    const authRoutes = ["/login", "/register"]; 
    const isProtectedRoute = protectedRoutes.some(route => path.startsWith(route));
    const isAuthRoute = authRoutes.some(route => path.startsWith(route)) || path === "/";
    console.log(`Path: ${path} | isProtected: ${isProtectedRoute} | Auth: ${isAuthenticated}`);

    if (!isAuthenticated && isProtectedRoute) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    if (isAuthenticated && isAuthRoute) {
        return NextResponse.redirect(new URL("/profile/me", request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ]
};