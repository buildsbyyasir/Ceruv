import { NextResponse } from "next/server";

/**
 * Preview deployments must never compete with production in search.
 * Vercel sets VERCEL_ENV=preview for preview deployments and
 * VERCEL_ENV=production for production deployments (including the
 * ceruv.vercel.app production alias, until ceruv.com is attached).
 * Only preview (and local development) gets X-Robots-Tag: noindex.
 */
export function middleware() {
  const response = NextResponse.next();
  if (process.env.VERCEL_ENV === "preview" || process.env.VERCEL_ENV === "development") {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
