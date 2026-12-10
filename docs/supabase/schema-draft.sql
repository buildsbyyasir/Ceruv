-- Ceruv — Supabase schema DRAFT (NOT APPLIED, 10 Dec 2026)
-- See docs/architecture/adr-001-supabase-deferred.md: no Supabase project
-- exists, no credentials exist, and this file has never been run against
-- any database. It is the starting point IF a persistence requirement
-- (saved calculations, accounts, admin rule workflow) ever triggers ADR-001.
-- Rules in the database must remain versioned + immutable per version, and
-- must be exported to the same test fixtures as the TypeScript engine.
-- Never expose the service-role key client-side. Never grant public writes
-- on tax-rule tables. Never store SSNs, bank data, or raw salary histories
-- without a separate, approved product requirement + protections.

create extension if not exists pgcrypto;

create table countries (
  code char(2) primary key,              -- ISO 3166-1 alpha-2, e.g. 'US'
  name text not null,
  currency char(3) not null,             -- ISO 4217, e.g. 'USD'
  default_locale text not null default 'en-US',
  status text not null default 'research' check (status in ('research','implemented','unsupported')),
  created_at timestamptz not null default now()
);

create table jurisdictions (
  id uuid primary key default gen_random_uuid(),
  country_code char(2) not null references countries(code),
  code text not null,                     -- e.g. 'US-CA', 'GB-SCT', 'CA-ON'
  name text not null,
  level text not null check (level in ('country','state','province','region','locality')),
  parent_id uuid references jurisdictions(id),
  status text not null default 'research' check (status in ('research','implemented','unsupported')),
  unique (country_code, code)
);
create index idx_jurisdictions_country on jurisdictions(country_code);

create table tax_years (
  id uuid primary key default gen_random_uuid(),
  country_code char(2) not null references countries(code),
  tax_year int not null,                  -- e.g. 2026
  label text not null,                    -- e.g. '2026/27' for GB
  starts_on date not null,
  ends_on date not null,
  unique (country_code, tax_year)
);

create table tax_rule_sets (
  id uuid primary key default gen_random_uuid(),
  jurisdiction_id uuid not null references jurisdictions(id),
  tax_year_id uuid not null references tax_years(id),
  version text not null,                  -- e.g. 'us-2026.1'; immutable once published
  status text not null default 'draft' check (status in ('draft','published','superseded')),
  published_at timestamptz,
  unique (jurisdiction_id, tax_year_id, version)
);
create index idx_rule_sets_jurisdiction on tax_rule_sets(jurisdiction_id);

create table tax_brackets (
  id uuid primary key default gen_random_uuid(),
  rule_set_id uuid not null references tax_rule_sets(id) on delete cascade,
  filing_status text,                     -- nullable where a country has none
  lower_bound numeric(18,2) not null,
  upper_bound numeric(18,2),             -- null = no upper bound
  rate numeric(6,4) not null,
  base_tax numeric(18,2) not null default 0
);
create index idx_brackets_rule_set on tax_brackets(rule_set_id);

create table payroll_contributions (
  id uuid primary key default gen_random_uuid(),
  rule_set_id uuid not null references tax_rule_sets(id) on delete cascade,
  name text not null,                     -- e.g. 'Social Security', 'CPP', 'NI Class 1'
  payer text not null check (payer in ('employee','employer','both')),
  rate numeric(6,4),
  wage_base numeric(18,2),               -- null = uncapped
  cap_amount numeric(18,2),
  threshold numeric(18,2)                -- e.g. Additional Medicare $200,000
);

create table deduction_rules (
  id uuid primary key default gen_random_uuid(),
  rule_set_id uuid not null references tax_rule_sets(id) on delete cascade,
  name text not null,                     -- e.g. 'Standard deduction', 'Personal Allowance'
  filing_status text,
  amount numeric(18,2),
  notes text
);

create table calculator_configurations (
  id uuid primary key default gen_random_uuid(),
  country_code char(2) not null references countries(code),
  slug text not null,                     -- e.g. 'paycheck'
  title text not null,
  enabled boolean not null default false,
  unique (country_code, slug)
);

create table rule_sources (
  id uuid primary key default gen_random_uuid(),
  rule_set_id uuid not null references tax_rule_sets(id) on delete cascade,
  source_name text not null,              -- e.g. 'IRS IR-2025-103'
  source_url text not null,
  publication_date date,
  verified_at timestamptz not null
);

create table rule_verification_history (
  id uuid primary key default gen_random_uuid(),
  rule_set_id uuid not null references tax_rule_sets(id) on delete cascade,
  verified_at timestamptz not null default now(),
  verifier text not null,
  result text not null check (result in ('pass','fail','flagged')),
  notes text
);

-- RLS (sketch — enable + test before any exposure; service role bypasses RLS
-- by design, anon/authenticated roles get only what is listed here):
-- alter table countries enable row level security;
-- create policy "public read published countries" on countries
--   for select using (true);  -- reference data only
-- Tax-rule tables: public SELECT only on rule sets with status='published'
-- (via a join policy), NO public INSERT/UPDATE/DELETE on any rule table.
-- Saved calculations / profiles (if ever added): owner-only policies
-- (auth.uid() = owner_id) + RLS on every table; test cross-user isolation.
