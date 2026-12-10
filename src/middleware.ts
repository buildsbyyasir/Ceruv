import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_NAME, parseCountryCode, resolveCountryCode } from "@/lib/geo";

/**
 * Two jobs:
 * 1. Preview deployments must never compete with production in search.
 *    Vercel sets VERCEL_ENV=preview for preview deployments and
 *    VERCEL_ENV=production for production deployments. Only preview
 *    (and local development) gets X-Robots-Tag: noindex.
 * 2. Country scoping. The visitor's country is resolved in this order —
 *    `ceruv-country` cookie (manual choice), then the Vercel IP-country
 *    header — and exposed to server components as the `x-ceruv-country`
 *    request header. A `?country=XX` query param sets the cookie and
 *    redirects to the same URL without the param.
 */
export function middleware(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("country");
  if (q !== null) {
    const url = request.nextUrl.clone();
    url.searchParams.delete("country");
    const response = NextResponse.redirect(url);
    const code = parseCountryCode(q);
    if (code) {
      response.cookies.set(COOKIE_NAME, code, {
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
        sameSite: "lax",
      });
    }
    return response;
  }

  // Next.js 15 removed request.geo from NextRequest, so the Vercel
  // x-vercel-ip-country header is the detection source. Note: on preview
  // deployments behind Vercel's login wall the header does not arrive
  // (the login-wall proxy strips it), so previews show the labelled US
  // default; production on the custom domain has no login wall and the
  // header arrives normally.
  const country = resolveCountryCode({
    cookie: request.cookies.get(COOKIE_NAME)?.value ?? null,
    header: request.headers.get("x-vercel-ip-country"),
  });
  const requestHeaders = new Headers(request.headers);
  // "UNKNOWN" is deliberate: an unsupported/undetected country must
  // never be silently treated as US. Server components show US as an
  // explicit, labelled default in that case.
  requestHeaders.set("x-ceruv-country", country ?? "UNKNOWN");
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  if (process.env.VERCEL_ENV === "preview" || process.env.VERCEL_ENV === "development") {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
