import { type NextRequest } from "next/server";
import { createAuthMiddleware } from "@campus-ride/api/supabase/middleware";

const authMiddleware = createAuthMiddleware({
  // No "/driver" prefix needed anymore — this entire app IS the driver
  // experience, so every non-auth route is protected.
  protectedPaths: ["/", "/onboarding", "/vehicle", "/trips", "/boarding", "/earnings", "/notifications", "/profile", "/documents"],
  authPaths: ["/login", "/register"],
  authenticatedHomePath: "/",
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
