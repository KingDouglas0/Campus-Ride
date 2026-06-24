import { type NextRequest } from "next/server";
import { createAuthMiddleware } from "@campus-ride/api/supabase/middleware";

const authMiddleware = createAuthMiddleware({
  protectedPaths: ["/", "/drivers", "/vehicles", "/routes", "/trips", "/bookings", "/payments", "/escrow", "/payouts", "/support", "/incidents", "/notifications", "/reports", "/audit-logs"],
  authPaths: ["/login"],
  authenticatedHomePath: "/",
  rateLimitedPaths: ["/login", "/forgot-password", "/reset-password"],
  rateLimitMax: 10,
  rateLimitWindow: 60,
});

export async function middleware(request: NextRequest) {
  return authMiddleware(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
