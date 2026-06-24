import { type NextRequest } from "next/server";
import { createAuthMiddleware } from "@campus-ride/api/supabase/middleware";

const authMiddleware = createAuthMiddleware({
  protectedPaths: ["/dashboard", "/trips", "/booking", "/bookings", "/tickets", "/notifications", "/profile"],
  authPaths: ["/login", "/register"],
  authenticatedHomePath: "/dashboard",
  rateLimitedPaths: ["/login", "/register", "/forgot-password", "/reset-password"],
  rateLimitMax: 5,
  rateLimitWindow: 60,
});

export async function middleware(request: NextRequest) {
  return authMiddleware(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
