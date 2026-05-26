import { auth } from "@/auth";
import { NextResponse } from "next/server";

// Basic in-memory rate limiting store for proxy segments
const rateLimitStore = new Map<string, { count: number; expires: number }>();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const MAX_REQUESTS = 100; // 100 requests per minute

export const proxy = auth(async (req) => {
  const ip = req.headers.get("x-forwarded-for") || "global-ip";
  const path = req.nextUrl.pathname;

  // 1. Edge-based Rate Limiter for secure endpoints
  if (path.startsWith("/api/")) {
    const now = Date.now();
    const limitData = rateLimitStore.get(ip);

    if (limitData) {
      if (now > limitData.expires) {
        rateLimitStore.set(ip, { count: 1, expires: now + RATE_LIMIT_WINDOW });
      } else {
        limitData.count += 1;
        if (limitData.count > MAX_REQUESTS) {
          return new NextResponse(
            JSON.stringify({ success: false, message: "Too many request payloads. Rate limit exceeded." }),
            { status: 429, headers: { "Content-Type": "application/json" } }
          );
        }
      }
    } else {
      rateLimitStore.set(ip, { count: 1, expires: now + RATE_LIMIT_WINDOW });
    }
  }

  // 2. JWT Route Guards Protection
  const isLoggedIn = !!req.auth;
  const role = req.auth?.user?.role;

  const isAdminRoute = path.startsWith("/admin");
  const isProtectedRoute = 
    path.startsWith("/profile") || 
    path.startsWith("/my-bookings") ||
    path.startsWith("/settings");

  if (isAdminRoute) {
    if (!isLoggedIn) {
      const loginUrl = new URL("/login", req.nextUrl);
      loginUrl.searchParams.set("callbackUrl", path);
      return NextResponse.redirect(loginUrl);
    }
    if (role !== "admin") {
      return NextResponse.redirect(new URL("/", req.nextUrl));
    }
  }

  if (isProtectedRoute && !isLoggedIn) {
    const loginUrl = new URL("/login", req.nextUrl);
    loginUrl.searchParams.set("callbackUrl", path);
    return NextResponse.redirect(loginUrl);
  }

  // 3. Production Security Headers Injection
  const response = NextResponse.next();
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "geolocation=(), microphone=(), camera=()");

  return response;
});

export const config = {
  matcher: [
    "/api/:path*",
    "/admin/:path*",
    "/profile/:path*",
    "/my-bookings/:path*",
    "/settings/:path*",
  ],
};
