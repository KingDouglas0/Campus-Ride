import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export interface AuthMiddlewareConfig {
  /** Path prefixes that require an authenticated session in this app. */
  protectedPaths: string[];
  /** Exact paths that signed-in users should be bounced away from (e.g. /login). */
  authPaths: string[];
  /** Where to send an already-authenticated user who lands on an authPath. */
  authenticatedHomePath: string;
  /** Paths that should have rate limiting applied (e.g. /login, /register, /forgot-password) */
  rateLimitedPaths?: string[];
  /** Maximum requests per window for rate limited paths */
  rateLimitMax?: number;
  /** Rate limit window in seconds */
  rateLimitWindow?: number;
}

// Simple in-memory rate limiter (use Redis in production)
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(
  identifier: string,
  maxRequests: number,
  windowSeconds: number
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const windowMs = windowSeconds * 1000;

  const record = rateLimitStore.get(identifier);
  if (!record || record.resetAt < now) {
    rateLimitStore.set(identifier, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1, resetAt: now + windowMs };
  }

  if (record.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetAt: record.resetAt };
  }

  record.count++;
  return { allowed: true, remaining: maxRequests - record.count, resetAt: record.resetAt };
}

function addSecurityHeaders(response: NextResponse): NextResponse {
  // Content Security Policy
  response.headers.set(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.paystack.co https://cdn.jsdelivr.net",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: https: blob:",
      "connect-src 'self' https://*.supabase.co https://api.paystack.co",
      "frame-src https://js.paystack.co",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; ")
  );

  // Security headers
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");

  // HSTS (only in production)
  if (process.env.NODE_ENV === "production") {
    response.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
  }

  return response;
}

// Each app (student, driver, admin) calls this with its own path config —
// the underlying session check against Supabase is identical everywhere,
// since auth is shared across the whole Campus Ride ecosystem.
export function createAuthMiddleware(config: AuthMiddlewareConfig) {
  const rateLimitedPaths = config.rateLimitedPaths ?? ["/login", "/register", "/forgot-password", "/reset-password"];
  const rateLimitMax = config.rateLimitMax ?? 5;
  const rateLimitWindow = config.rateLimitWindow ?? 60; // 5 requests per minute

  return async function updateSession(request: NextRequest) {
    let response = NextResponse.next({ request: { headers: request.headers } });

    // Rate limiting for auth endpoints
    const isRateLimited = rateLimitedPaths.some((p) => request.nextUrl.pathname.startsWith(p));
    if (isRateLimited) {
      const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
                 request.headers.get("x-real-ip") ||
                 "unknown";
      const rateLimitKey = `${ip}:${request.nextUrl.pathname}`;
      const rateLimit = checkRateLimit(rateLimitKey, rateLimitMax, rateLimitWindow);

      response.headers.set("X-RateLimit-Limit", String(rateLimitMax));
      response.headers.set("X-RateLimit-Remaining", String(rateLimit.remaining));
      response.headers.set("X-RateLimit-Reset", String(Math.ceil(rateLimit.resetAt / 1000)));

      if (!rateLimit.allowed) {
        const retryAfter = Math.ceil((rateLimit.resetAt - Date.now()) / 1000);
        response.headers.set("Retry-After", String(retryAfter));
        return new NextResponse(
          JSON.stringify({ error: "Too many requests. Please try again later." }),
          {
            status: 429,
            headers: { ...Object.fromEntries(response.headers), "Content-Type": "application/json" },
          }
        );
      }
    }

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return request.cookies.get(name)?.value;
          },
          set(name: string, value: string, options: CookieOptions) {
            response.cookies.set({ name, value, ...options });
          },
          remove(name: string, options: CookieOptions) {
            response.cookies.set({ name, value: "", ...options });
          },
        },
      },
    );

    const { data: { user } } = await supabase.auth.getUser();

    const isProtected = config.protectedPaths.some((p) => request.nextUrl.pathname.startsWith(p));

    if (isProtected && !user) {
      const redirectUrl = new URL("/login", request.url);
      redirectUrl.searchParams.set("redirectTo", request.nextUrl.pathname);
      return addSecurityHeaders(NextResponse.redirect(redirectUrl));
    }

    if (config.authPaths.includes(request.nextUrl.pathname) && user) {
      return addSecurityHeaders(NextResponse.redirect(new URL(config.authenticatedHomePath, request.url)));
    }

    return addSecurityHeaders(response);
  };
}
