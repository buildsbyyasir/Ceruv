# ADR-002 — Vercel, static-first, no database-backed calculations

**Status:** Accepted (10 Dec 2026)

## Context

- Ceruv is a Next.js 15 / React 19 / TypeScript app on Vercel (project `ceruv`, live at `ceruv.vercel.app`). Pages are statically prerendered; calculators recalculate client-side from versioned rule datasets. There is one trivial API route (`/api/health`).
- Live headers (10 Dec 2026) already show HSTS, `X-Frame-Options: DENY`, `nosniff`, strict referrer policy, and Vercel edge caching.
- Competitor research: Next.js + React is the standard among the leaders (Talent.com, Gusto, SmartAsset, ADP); NerdWallet is verifiably hosted on Vercel. Vercel is proven infrastructure, not an SEO advantage.
- Vercel dashboard access is not available to the build agent (no Vercel login/connector); dashboard settings (custom domain, env vars, logs, deployment protection) cannot be verified from the repo and are not claimed here.

## Decision

1. **Static-first:** calculator and content pages are statically generated; calculations happen in the browser from the bundled rule dataset. No server round-trip per calculation, no caching of calculation results. Static assets (`/_next/static/*`) are cached immutable (see `vercel.json`); `sitemap.xml` / `robots.txt` revalidate hourly.
2. **Preview isolation:** `src/middleware.ts` sets `X-Robots-Tag: noindex, nofollow` only when `VERCEL_ENV` is `preview` or `development`. Production (including the `ceruv.vercel.app` production alias) is unaffected.
3. **Security headers** live in `next.config.ts` (HSTS via Vercel, `nosniff`, referrer policy, frame denial, `Permissions-Policy`). No Content-Security-Policy is set deliberately: Next.js relies on inline scripts for hydration, and a `script-src 'self'` policy without nonces would break the app; a CSP with `'unsafe-inline'` would add little. Revisit if a nonce-based CSP is implemented properly.
4. **No secrets in the frontend:** there are no environment variables in the repo and none are needed. Any future server-side key (e.g. Supabase service role, if ADR-001 is ever reversed) must live in Vercel project env vars, never in `NEXT_PUBLIC_*` and never in Git.
5. **No rate limiting yet:** the only server route is `/api/health`. Add rate limiting only when a public server endpoint that accepts user input exists.

## Domain cutover checklist (blocked — needs owner action, do not do silently)

- [ ] Attach `ceruv.com` (+ `www`) in the Vercel project and verify DNS/SSL.
- [ ] Confirm the production deployment serves `ceruv.com` and redirects `www` → apex (or vice versa, one canonical host).
- [ ] Re-verify canonical URLs, sitemap, and robots point at the verified host (code currently canonicalizes to `ceruv.com` before the domain is verified — see blueprint risk register).
- [ ] Submit the sitemap in Google Search Console only after the above passes.
- [ ] Confirm preview deployments remain noindex (middleware) and are not submitted anywhere.
