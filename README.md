# Ceruv

Ceruv is being built as a free-tier-first web application. The initial product scope includes a country-aware tax calculation engine; all tax rules must be jurisdiction-specific, source-dated, tested, and clearly labeled as estimates until reviewed.

## Initial architecture

- **Web application:** Next.js + TypeScript, deployed on Vercel.
- **Database:** Supabase PostgreSQL (Prisma provider: `postgresql`).
- **Styling:** Tailwind CSS.
- **Validation:** Zod at application boundaries.
- **Testing:** unit tests for calculation rules and integration tests for persistence.
- **CI:** GitHub Actions for type-checking, linting, and tests.

A separate NestJS service is intentionally deferred: the current deployment target is Vercel's free tier, and a separate always-on backend would add operational complexity and may require paid hosting. Server-side logic can begin in protected Next.js route handlers and be extracted later if requirements justify it.

## Repository status

This repository was initially empty. This commit records the architecture decision only; application code, database schema, tax rules, production secrets, and deployment configuration have not yet been added.

## Non-negotiable engineering rules

1. Never commit passwords, API keys, database URLs, service-role keys, or private certificates.
2. Keep privileged database credentials server-side; never expose them through `NEXT_PUBLIC_*`.
3. Enable and test row-level security before exposing user-owned tables through Supabase APIs.
4. Do not invent tax rates. Every jurisdiction rule must include an authoritative source, effective date, and tests.
5. Use decimal-safe arithmetic for money; never rely on binary floating-point for tax calculations.
6. Add migrations and automated tests for every schema or calculation-rule change.
7. Keep production DNS, billing, and destructive database changes separate from development work and require explicit review.

## Local development

The application workspace and scripts will be added in the next implementation commit after confirming the product's first calculator and required jurisdictions.
