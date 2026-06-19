import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
	const isAuthenticated = false; 
	const path = request.nextUrl.pathname;

	const protectedRoutes = ["/profile", "/quiz", "/logout"];
	const authRoutes = ["/login", "/register"]; 

	if (!isAuthenticated && protectedRoutes.includes(path)) {
		return NextResponse.redirect(new URL("/login", request.url));
	}

	if (isAuthenticated && authRoutes.includes(path)) {
		return NextResponse.redirect(new URL("/profile", request.url));
	}

	return NextResponse.next();
}

export const config = {
	matcher: [
		'/((?!api|_next/static|_next/image|favicon.ico).*)',
	]
};
