# ADR-001 — Supabase deferred: tax rules stay in version-controlled code

**Status:** Accepted (10 Dec 2026) · **Deciders:** Ceruv build · **Supersedes:** docs/ARCHITECTURE.md §5/§9 (which assumed a Supabase project)

## Context

- The repo contains no Supabase code, no Prisma schema, no `.env`, no Supabase project credentials, and no code path that reads from a database. The only Supabase claim is in `docs/ARCHITECTURE.md` ("a Supabase PostgreSQL project is connected; public schema empty") — unverified, and nothing in the codebase uses it.
- Ceruv's current product has no accounts, no saved calculations, no admin rule-editing workflow, no user preferences, and no analytics store. Every calculator is a pure function of its inputs.
- Tax rules are already versioned, sourced, and tested in code (`src/lib/tax/us-2026.ts`, `ca-2026.ts`, `gb-2026.ts` …), each with a dataset version, source URLs, effective dates, and unit tests against official worked examples. A database would not make those rules more correct — it would add a second source of truth that can drift from the tested code.
- Competitor technology research (10 Dec 2026, `~/workspace/ceruv/research/competitor-tech-stack.md`): no competitor in the set verifiably uses Supabase, and none exposes a database-backed calculator API. Calculator.net serves its calculators with plain PHP + client-side JS at massive scale. NerdWallet is the one competitor verifiably on Vercel; the rest are on AWS CloudFront / Akamai / Cloudflare.

## Decision

**Do not introduce Supabase (or any database) now.** Keep tax rules, jurisdictions, and calculator configuration in version-controlled TypeScript datasets, reviewed in pull requests, tested in CI, and deployed with the app.

## Consequences

- No database credentials to leak, rotate, or misconfigure; no RLS policy that can be wrong; no query latency on the calculator path; no paid-plan risk.
- Rule changes go through the same review + test + deploy pipeline as code, and a rule version is immutable once released (corrections create a new version).
- No saved-calculation / account / admin features until a concrete requirement exists.

## When to revisit (any one of these triggers re-opens this ADR)

1. A shipped feature needs persistence: saved calculations, user accounts, or preferences.
2. A non-engineer needs to edit tax rules without a code deploy (admin rule workflow), with review + audit requirements.
3. Analytics needs queryable event storage beyond privacy-safe aggregate events.
4. Rule datasets grow beyond what is reviewable in code (e.g. all 50 US states × local taxes with full history).

## If Supabase is adopted later

- Use the draft schema in `docs/supabase/schema-draft.sql` as the starting point — **it is a draft, not applied, and no Supabase project exists**. It covers countries, jurisdictions, tax years, rules, brackets, contributions, deductions, configurations, sources, and verification history, with foreign keys, indexes, and RLS policy sketches.
- Rules in the database must still be versioned and immutable per version, exported to the same test fixtures, and never replace the tested TypeScript engine as the calculation authority until the engine reads them through a tested adapter.
- Service-role key stays server-side only; public access is read-only (anon) on published rule versions at most, and tax-rule tables are never publicly writable.
