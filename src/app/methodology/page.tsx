import type { Metadata } from "next";
import Link from "next/link";
import { US_2026_DATASET_VERSION, US_2026_SOURCES, US_2026_VERIFIED_AT } from "@/lib/tax/us-2026";
import { CA_2026_DATASET_VERSION, CA_2026_SOURCES, CA_2026_VERIFIED_AT } from "@/lib/tax/ca-2026";
import { GB_2026_DATASET_VERSION, GB_2026_SOURCES, GB_2026_VERIFIED_AT } from "@/lib/tax/gb-2026";
import { IE_2026_DATASET_VERSION, IE_2026_SOURCES, IE_2026_VERIFIED_AT } from "@/lib/tax/ie-2026";
import { AU_2026_DATASET_VERSION, AU_2026_SOURCES, AU_2026_VERIFIED_AT } from "@/lib/tax/au-2026";
import { SG_2026_DATASET_VERSION, SG_2026_SOURCES, SG_2026_VERIFIED_AT } from "@/lib/tax/sg-2026";
import { DE_2026_DATASET_VERSION, DE_2026_SOURCES, DE_2026_VERIFIED_AT } from "@/lib/tax/de-2026";
import { FR_2026_DATASET_VERSION, FR_2026_SOURCES, FR_2026_VERIFIED_AT } from "@/lib/tax/fr-2026";
import { NL_2026_DATASET_VERSION, NL_2026_SOURCES, NL_2026_VERIFIED_AT } from "@/lib/tax/nl-2026";
import { IT_2026_DATASET_VERSION, IT_2026_SOURCES, IT_2026_VERIFIED_AT } from "@/lib/tax/it-2026";
import { ES_2026_DATASET_VERSION, ES_2026_SOURCES, ES_2026_VERIFIED_AT } from "@/lib/tax/es-2026";
import { IN_2026_DATASET_VERSION, IN_2026_SOURCES, IN_2026_VERIFIED_AT } from "@/lib/tax/in-2026";
import { JP_2026_DATASET_VERSION, JP_2026_SOURCES, JP_2026_VERIFIED_AT } from "@/lib/tax/jp-2026";
import { BR_2026_DATASET_VERSION, BR_2026_SOURCES, BR_2026_VERIFIED_AT } from "@/lib/tax/br-2026";
import { MX_2026_DATASET_VERSION, MX_2026_SOURCES, MX_2026_VERIFIED_AT } from "@/lib/tax/mx-2026";
import { COUNTRY_REGISTRY } from "@/lib/tax/engine";

export const metadata: Metadata = {
  title: "Methodology, Sources & Limitations — Ceruv",
  description:
    "How Ceruv calculates take-home pay: the 2026 US federal tax rules, official IRS and DOL sources, what is included and excluded, and what is not yet implemented.",
  alternates: { canonical: "https://ceruv.com/methodology" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "name": "Home",
      "item": "https://ceruv.com/"
    },
    {
      "@type": "ListItem",
      "position": 2,
      "name": "Methodology, Sources & Limitations",
      "item": "https://ceruv.com/methodology"
    }
  ]
};

export default function Methodology() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    <main className="bg-[#F3F7FB]">
      <div className="mx-auto min-h-[70vh] max-w-[1200px] px-5 py-10 md:px-8 md:py-14">
        <nav aria-label="Breadcrumb" className="text-sm text-[#4B5563]">
          <Link href="/" className="hover:text-[#4F46E5]">Home</Link>
          <span className="mx-2 text-[#9AA3B2]">/</span>
          <span className="font-semibold text-[#0F1524]">Methodology</span>
        </nav>
        <div className="mt-8 text-center">
          <p className="inline-block rounded-full bg-[#E4E9FD] px-4 py-1.5 text-[11px] font-bold uppercase tracking-[.14em] text-[#4F46E5]">
            Transparent Calculation Methodology · Verified 2026 Tax Tables · Open Formulas
          </p>
          <h1 className="mx-auto mt-5 max-w-[720px] text-4xl font-bold leading-[1.08] tracking-[-.03em] text-[#0F1524] md:text-[2.75rem]">
            Our Calculation Methodology
          </h1>
          <p className="mx-auto mt-4 max-w-[640px] text-base leading-7 text-[#4B5563]">
            How Ceruv computes paycheck, salary, overtime, and tax calculations. Complete transparency into our
            data sources, formulas, and withholding logic. Every number comes from a versioned rule dataset with a
            named official source — if a rule is not verified, it is not used.
          </p>
        </div>


        {/* Core Calculation Flow */}
        <section aria-label="Core calculation flow" className="mt-12">
          <h2 className="text-2xl font-bold tracking-[-.02em] text-[#0F1524]">Core Calculation Flow</h2>
          <div className="mt-6 rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)] md:p-8">
            <h3 className="text-lg font-bold text-[#0F1524]">Standard Net Pay Calculation Flow</h3>
            <div className="mt-6 grid gap-3 md:grid-cols-4">
              {[
                { n: "1", t: "Gross Earnings", d: "Base salary, hourly wages, overtime pay, bonuses, commissions", icon: <><rect x="10" y="14" width="44" height="36" rx="3" /><path d="M10 24h44M18 32h12" /></> },
                { n: "2", t: "Pre-Tax Deductions", d: "401(k), HSA, FSA, pre-tax medical / dental premiums", icon: <><path d="M32 8v48M40 16c0-4-4-6-8-6s-8 2-8 6 4 6 8 6 8 2 8 6-4 6-8 6-8-2-8-6" /><circle cx="32" cy="32" r="22" /></> },
                { n: "3", t: "Tax Withholdings", d: "Federal income tax, FICA Social Security & Medicare, state / local taxes", icon: <><rect x="12" y="8" width="40" height="48" rx="3" /><path d="M20 18h24M20 26h24M20 34h14" /></> },
                { n: "4", t: "Post-Tax & Net Pay", d: "Post-tax deductions, garnishments → final take-home pay", icon: <><circle cx="32" cy="32" r="22" /><path d="M32 22v20M26 32h12" /></> },
              ].map((step) => (
                <div key={step.n} className="rounded-[14px] border border-[#E6EAF0] bg-[#F4F6FA] p-5 text-center">
                  <svg viewBox="0 0 64 64" className="mx-auto h-12 w-12" fill="none" aria-hidden="true">
                    <defs>
                      <linearGradient id={`methGrad${step.n}`} x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#6366F1" />
                        <stop offset="1" stopColor="#8B5CF6" />
                      </linearGradient>
                    </defs>
                    <g stroke={`url(#methGrad${step.n})`} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">{step.icon}</g>
                  </svg>
                  <p className="mt-3 text-sm font-bold text-[#0F1524]">{step.t}</p>
                  <p className="mt-1 text-xs leading-5 text-[#4B5563]">{step.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Formula Breakdown & Mathematical Models */}
        <section aria-label="Formula breakdown and mathematical models" className="mt-12">
          <h2 className="text-2xl font-bold tracking-[-.02em] text-[#0F1524]">Formula Breakdown &amp; Mathematical Models</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div>
              <h3 className="text-lg font-bold text-[#0F1524]">Paycheck &amp; Salary Formulas</h3>
              <div className="mt-4 space-y-4">
                <article className="rounded-[14px] border border-[#E6EAF0] bg-white p-5 shadow-[0_1px_3px_rgba(15,21,36,0.05)]">
                  <h4 className="text-sm font-bold text-[#0F1524]">Annual Salary to Pay Period</h4>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[#4B5563]">
                    <li>Formula: Gross Pay per Period = Annual Salary ÷ Total Pay Periods</li>
                    <li>Periods: Weekly (52), Bi-Weekly (26), Semi-Monthly (24), Monthly (12)</li>
                  </ul>
                </article>
                <article className="rounded-[14px] border border-[#E6EAF0] bg-white p-5 shadow-[0_1px_3px_rgba(15,21,36,0.05)]">
                  <h4 className="text-sm font-bold text-[#0F1524]">Overtime Pay Formula</h4>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[#4B5563]">
                    <li>Formula: Overtime Pay = Regular Hourly Rate × Overtime Multiplier (1.5× / 2.0×) × Overtime Hours</li>
                    <li>Combined Pay: Total Gross = (Regular Hours × Rate) + Overtime Pay</li>
                  </ul>
                </article>
                <article className="rounded-[14px] border border-[#E6EAF0] bg-white p-5 shadow-[0_1px_3px_rgba(15,21,36,0.05)]">
                  <h4 className="text-sm font-bold text-[#0F1524]">Net Take-Home Pay Model</h4>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[#4B5563]">
                    <li>Formula: Net Pay = Gross Pay − Pre-Tax Deductions − Taxes − Post-Tax Deductions</li>
                  </ul>
                </article>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#0F1524]">Tax Withholding &amp; Deductions Logic</h3>
              <div className="mt-4 space-y-4">
                <article className="rounded-[14px] border border-[#E6EAF0] bg-white p-5 shadow-[0_1px_3px_rgba(15,21,36,0.05)]">
                  <h4 className="text-sm font-bold text-[#0F1524]">Federal Income Tax (IRS Pub. 15-T)</h4>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[#4B5563]">
                    <li>Progressive tax bracket stepping: Bracketed Tax = Σ (income within bracket × bracket rate)</li>
                    <li>Adjustments: standard deduction applied based on filing status (Single $16,100, Married Joint $32,200, Head of Household $24,150)</li>
                  </ul>
                </article>
                <article className="rounded-[14px] border border-[#E6EAF0] bg-white p-5 shadow-[0_1px_3px_rgba(15,21,36,0.05)]">
                  <h4 className="text-sm font-bold text-[#0F1524]">FICA Tax Withholdings</h4>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[#4B5563]">
                    <li>Social Security: 6.2% of gross pay up to the annual wage ceiling ($184,500 in 2026)</li>
                    <li>Medicare: 1.45% of gross pay (plus 0.9% additional Medicare tax over $200,000)</li>
                  </ul>
                </article>
                <article className="rounded-[14px] border border-[#E6EAF0] bg-white p-5 shadow-[0_1px_3px_rgba(15,21,36,0.05)]">
                  <h4 className="text-sm font-bold text-[#0F1524]">State &amp; Local Income Tax Model</h4>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[#4B5563]">
                    <li>Multi-tier progressive tables, flat rates, or zero-tax handling based on state tax code schedules.</li>
                  </ul>
                </article>
              </div>
            </div>
          </div>
        </section>

        {/* Verified Data Sources & Regulatory Alignment */}
        <section aria-label="Verified data sources and regulatory alignment" className="mt-12">
          <h2 className="text-2xl font-bold tracking-[-.02em] text-[#0F1524]">Verified Data Sources &amp; Regulatory Alignment</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-4">
            {[
              { t: "Internal Revenue Service (IRS)", d: "IRS Publication 15-T (Federal Income Tax Withholding Methods) and Form W-4 guidelines updated for 2026." },
              { t: "State Departments of Revenue", d: "State withholding schedules, progressive / flat tax brackets, and local payroll thresholds." },
              { t: "Social Security Administration (SSA)", d: "Current FICA contribution limits, caps, and Medicare withholding percentages." },
              { t: "Fair Labor Standards Act (FLSA)", d: "US Department of Labor standard guidelines for 40-hour workweeks and overtime multipliers." },
            ].map((c) => (
              <article key={c.t} className="rounded-[14px] border border-[#E6EAF0] bg-white p-5 shadow-[0_1px_3px_rgba(15,21,36,0.05)]">
                <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="#4F46E5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 2l8 3v6c0 5-3.5 9-8 10-4.5-1-8-5-8-10V5l8-3z" />
                  <path d="M8.5 12l2.5 2.5 4.5-5" />
                </svg>
                <h3 className="mt-3 text-sm font-bold text-[#0F1524]">{c.t}</h3>
                <p className="mt-1 text-xs leading-5 text-[#4B5563]">{c.d}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Rounding & Precision Policy */}
        <section aria-label="Rounding and precision policy" className="mt-12">
          <div className="rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)] md:p-8">
            <h2 className="text-xl font-bold text-[#0F1524]">Rounding &amp; Precision Policy</h2>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-6 text-[#4B5563]">
              <li>Fractional hours: calculated to 4 decimal places, rounded to the nearest cent ($0.01).</li>
              <li>Annualization: daily and hourly rates based on the standard 2,080-hour work year (40 hrs/wk × 52 weeks).</li>
              <li>Deductions priority: pre-tax retirement &amp; health applied prior to taxable income bracket assessment.</li>
              <li>Per-paycheck amounts are rounded to the cent, so paychecks can differ from annual totals by a few cents (documented $0.18 drift over 26 paychecks in the $60,000 test case).</li>
            </ul>
          </div>
        </section>

        {/* CTA banner */}
        <section aria-label="Explore verified calculations" className="mt-12">
          <div className="flex flex-col items-start justify-between gap-5 rounded-[14px] border border-[#4F46E5]/30 bg-[#E4E9FD]/40 p-6 md:flex-row md:items-center md:p-8">
            <div>
              <h2 className="text-2xl font-bold tracking-[-.02em] text-[#0F1524]">Explore Verified Calculations</h2>
              <p className="mt-2 text-sm leading-6 text-[#4B5563]">Try our calculators risk-free with no account required.</p>
            </div>
            <a
              href="/calculators"
              className="shrink-0 rounded-full bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] px-6 py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(79,70,229,.35)] transition-opacity hover:opacity-90"
            >
              Go to Calculators →
            </a>
          </div>
        </section>

        <h2 className="mt-14 text-2xl font-bold tracking-[-.02em] text-[#0F1524]">Full Methodology by Country</h2>
        <p className="mt-2 max-w-[720px] text-sm leading-6 text-[#4B5563]">
          One shared engine contract, one adapter per country. A country is only listed as implemented when its
          rules are verified, its engine is built, and its tests pass against official worked examples. The full
          versioned datasets, key figures, known limitations and changelog follow below.
        </p>
        <section className="mt-6 rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)] md:p-8">
          <h2 className="text-xl font-bold">United States — tax year 2026</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Dataset <strong>{US_2026_DATASET_VERSION}</strong> · Rules verified <strong>{US_2026_VERIFIED_AT}</strong> against the official sources below.
            The engine keeps two separate calculations, because the IRS does: (a) annual income-tax liability — 2026 brackets plus the standard deduction;
            (b) per-paycheck withholding — IRS Publication 15-T Worksheet 1A (Percentage Method). They coincide only in clean cases.
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-6">
            {US_2026_SOURCES.map((s) => (
              <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="text-[var(--green-deep)] underline underline-offset-2">{s.label} ↗</a></li>
            ))}
          </ul>
          <h3 className="mt-6 font-bold">Key figures (2026)</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li>Federal brackets 10% / 12% / 22% / 24% / 32% / 35% / 37% (Rev. Proc. 2025-32).</li>
            <li>Standard deduction: single $16,100 · married filing jointly $32,200 · head of household $24,150.</li>
            <li>Social Security 6.2% on the first $184,500 of wages (max $11,439); Medicare 1.45% on all wages; Additional Medicare 0.9% withheld on wages over $200,000.</li>
            <li>FLSA overtime: 1.5× the regular rate over 40 hours in a workweek, nonexempt employees only (DOL Fact Sheet #23).</li>
            <li>Qualified overtime deduction (2025–2028): a deduction claimed on the annual return (Schedule 1-A), cap $12,500 / $25,000 joint, phase-out over MAGI $150,000 / $300,000 joint. It is NOT an exclusion from income and does NOT reduce withholding or FICA. Default: withhold on full wages; show the saving at filing.</li>
            <li>Bonus / supplemental wages (Pub. 15 §7): flat 22% withholding, 37% on supplemental wages over $1M in the calendar year; aggregate method also implemented.</li>
          </ul>
          <h3 className="mt-6 font-bold">Known limitations — read before relying on a result</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li>State income tax is modelled for seventeen taxed states — California, North Carolina, South Carolina, Indiana, Ohio, Virginia, Michigan, Maryland, Missouri, Oklahoma, Illinois, Georgia, Colorado, Oregon, Minnesota, Pennsylvania and New Jersey — each with its own verified state calculator, plus $0 for the nine no-income-tax states (AK, FL, NV, NH, SD, TN, TX, WA, WY). Every other state, including New York, is not modelled yet and is excluded from the result — never estimated from another state&apos;s table.</li>
            <li>W-4 Step 2 (two jobs / spouse works): the Pub. 15-T Step-2-Checkbox tables are implemented in full (us-2026.1) — Step 2 results are exact lookups, not approximations.</li>
            <li>The overtime-deduction phase-out rate ($100 per $1,000 of MAGI over the threshold) is documented from IRC §225(b)(2) as quoted in secondary sources; IRS FS-2026-13 states only the thresholds. Re-verify against the final Schedule 1-A instructions before relying on it.</li>
            <li>Per-paycheck amounts are rounded to the cent, so paychecks can differ from annual totals by a few cents (documented $0.18 drift over 26 paychecks in the $60,000 test case).</li>
            <li>Results are estimates, not tax advice. Your employer&apos;s payroll system, benefits, state/local tax and W-4 can change the result.</li>
          </ul>
        </section>

        <section className="mt-6 rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)] md:p-8">
          <h2 className="text-xl font-bold">Canada — tax year 2026</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Dataset <strong>{CA_2026_DATASET_VERSION}</strong> · Rules verified <strong>{CA_2026_VERIFIED_AT}</strong> against the official sources below.
            The engine keeps two separate calculations, because the CRA does: (a) annual income-tax liability — progressive brackets on taxable income, minus non-refundable credits at the lowest rate;
            (b) per-paycheque withholding — CRA T4127 Option 1 (R × A − K, credits at 14%). They coincide only in clean cases — at $120,000 in Ontario the withholding is $0.47 above the liability, because the published K constants are rounded to whole dollars.
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-6">
            {CA_2026_SOURCES.map((s) => (
              <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="text-[var(--green-deep)] underline underline-offset-2">{s.label} ↗</a></li>
            ))}
          </ul>
          <h3 className="mt-6 font-bold">Key figures (2026)</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li>Federal brackets 14% / 20.5% / 26% / 29% / 33% (the lowest rate fell from 15% in 2024 to 14% for 2026).</li>
            <li>Basic personal amount $16,452 (TD1 claim code 1); Canada employment amount $1,501.</li>
            <li>CPP 5.95% on pensionable earnings to $74,600 (maximum $4,230.45); CPP2 4% on earnings $74,600–$85,000 (maximum $416); EI 1.63% on insurable earnings to $68,900 (maximum $1,123.07). Rates are for outside Quebec.</li>
            <li>Ontario: brackets 5.05%–13.16%, basic personal amount $12,989, surtax (20% over $5,818 of basic tax, plus 36% over $7,446), Ontario Health Premium to $900, tax reduction $300 basic amount.</li>
            <li>Ontario overtime: 1.5× over 44 hours a week (ESA Part VIII); the federal threshold is 40 hours a week. Overtime pay is ordinary employment income in Canada — there is no Canadian equivalent of the US &ldquo;no tax on overtime&rdquo; deduction.</li>
          </ul>
          <h3 className="mt-6 font-bold">Known limitations — read before relying on a result</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li><strong>Quebec is not supported.</strong> Quebec uses QPP (6.30%), QPIP and Revenu Québec rates — a separate module. The calculator refuses Quebec rather than showing a rest-of-Canada estimate.</li>
            <li><strong>Ontario is the only province implemented.</strong> Other provinces return a federal-only estimate with a warning; their surtaxes, health premiums and tax reductions are not verified yet.</li>
            <li>The basic personal amount phase-out between net income $181,440 and $258,482 is a straight-line interpolation between the verified maximum ($16,452) and minimum ($14,829). The exact CRA phase-out formula was not verified on a CRA page — results in that range carry a warning and should be cross-checked against CRA&apos;s Payroll Deductions Online Calculator (PDOC).</li>
            <li>Displayed breakdown components are rounded to the cent; the Ontario total is rounded once from the unrounded sum, so the components can differ from the total by $0.01.</li>
            <li>Per-paycheque amounts are rounded to the cent, so paychecks can differ from annual totals by a few cents. Results are estimates, not tax advice.</li>
          </ul>
        </section>

        <section className="mt-6 rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)] md:p-8">
          <h2 className="text-xl font-bold">United Kingdom — tax year 2026/27 (6 April 2026 – 5 April 2027)</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Dataset <strong>{GB_2026_DATASET_VERSION}</strong> · Rules verified <strong>{GB_2026_VERIFIED_AT}</strong> against the official sources below.
            The engine keeps two separate calculations, because HMRC does: (a) Income Tax — CUMULATIVE across the tax year, through the rUK or Scottish bands;
            (b) National Insurance — PER PAY PERIOD, non-cumulative, Class 1 Category A on that period&apos;s pay only. They are not the same method, and the
            per-period NI figure can differ from the annual-threshold figure by a few pounds.
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-6">
            {GB_2026_SOURCES.map((s) => (
              <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="text-[var(--green-deep)] underline underline-offset-2">{s.label} ↗</a></li>
            ))}
          </ul>
          <h3 className="mt-6 font-bold">Key figures (2026/27)</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li>Personal Allowance £12,570, tapered by £1 for every £2 of income over £100,000, down to £0 at £125,140. Standard tax code 1257L (S1257L in Scotland).</li>
            <li>England, Wales and Northern Ireland: 20% to £37,700 of taxable income (£50,270 total), 40% to £125,140, 45% above. Scotland: 19% / 20% / 21% / 42% / 45% / 48% (starter to £3,967, basic to £16,956, intermediate to £31,092, higher to £62,430, advanced to £125,140, top above).</li>
            <li>National Insurance, Class 1 Category A: 8% above the Primary Threshold (£242/week, £1,048/month, £12,570/year) up to the Upper Earnings Limit (£967/week, £4,189/month, £50,270/year), 2% above. Fortnightly thresholds are 2× weekly (£484 / £1,934); 4-weekly are 4× weekly (£968 / £3,868).</li>
            <li>Student loan (thresholds read directly on GOV.UK 2026-12-10): Plan 1 £26,900 · Plan 2 £29,385 · Plan 4 £33,795 · Plan 5 £25,000 at 9% above the threshold; Postgraduate Loan £21,000 at 6%, charged on top of any plan.</li>
            <li>Workplace pension is an optional input only, never a default: % of qualifying earnings (£6,240–£50,270). Salary sacrifice reduces taxable pay and NI-able pay; net-pay arrangement reduces taxable pay only; relief at source comes out of net pay (employee pays 80%, the scheme adds basic-rate relief).</li>
            <li>Overtime is contractual in the UK — there is no statutory 1.5×. The overtime helper takes the multiplier from the contract; overtime pay is ordinary pay for tax and NI.</li>
          </ul>
          <h3 className="mt-6 font-bold">Known limitations — read before relying on a result</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li><strong>Income Tax is cumulative, NI is per period.</strong> For £45,000 paid monthly the per-period NI is £2,593.92 a year; 8% of annual pay above £12,570 would give £2,594.40. The £0.48 is the method difference, not an error — the engine follows the payslip (per-period) method.</li>
            <li>Student loan is computed annually here and divided by the pay periods; on a real payslip HMRC works it out per pay period against the period threshold and rounds down to whole pounds, so a payslip can differ by a few pounds.</li>
            <li>Only NI Category A is modelled. Other category letters (B, J, M, H, V, C …) and directors&apos; NI (calculated annually) are not supported.</li>
            <li>Relief-at-source pension figures use basic-rate relief only. Higher-rate taxpayers claim the extra relief through Self Assessment, which is not modelled.</li>
            <li><strong>Ireland is a separate adapter.</strong> Nothing in the UK engine applies to Ireland (different tax year, tax credits instead of an allowance, USC and PRSI instead of NI) — see the Ireland section below.</li>
            <li>Results are estimates, not tax advice. Your employer&apos;s payroll system, benefits, tax code and pension arrangement can change the result.</li>
          </ul>
        </section>

        <section className="mt-6 rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)] md:p-8">
          <h2 className="text-xl font-bold">Ireland — calendar year 2026</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Dataset <strong>{IE_2026_DATASET_VERSION}</strong> · Rules verified <strong>{IE_2026_VERIFIED_AT}</strong> against the official sources below.
            Ireland has no tax-free allowance. Three deductions are calculated independently: (1) Income Tax — charged from the first euro (20% to the standard rate cut-off point, 40% above), then tax credits are subtracted from the tax bill;
            (2) USC — charged on gross pay, no credits; (3) PRSI — assessed per pay period, with a mid-year rate step (4.2% Jan–Sep, 4.35% Oct–Dec).
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-6">
            {IE_2026_SOURCES.map((s) => (
              <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="text-[var(--green-deep)] underline underline-offset-2">{s.label} ↗</a></li>
            ))}
          </ul>
          <h3 className="mt-6 font-bold">Key figures (2026)</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li>Standard rate cut-off point (SRCOP): single €44,000 · single parent €48,000 · married, one income €53,000 · married, two incomes €53,000 plus up to €35,000 from the lower earner. Tax credits: Personal €2,000 single / €4,000 married; Employee (PAYE) €2,000 per earner (capped at 20% of PAYE income under €10,000). Credits reduce the tax bill only — never below €0, never USC or PRSI.</li>
            <li>USC: 0.5% on the first €12,012, 2% to €28,700, 3% to €70,044, 8% above. Total income of €13,000 or less pays no USC at all; just above €13,000, USC is charged on all income from the first euro.</li>
            <li>PRSI, Class A: no employee PRSI at or below €352/week (€1,525/month); above that, 4.2% Jan–Sep 2026 and 4.35% Oct–Dec 2026 (blended 4.2375% for a full year at even pay). Employer PRSI is 9.0% / 11.25% Jan–Sep and 9.15% / 11.40% Oct–Dec, split at €552/week — an employer cost, never deducted from take-home pay.</li>
            <li>MyFutureFund (auto-enrolment from 1 January 2026, ages 23–60, earning over €20,000 a year): employee 1.5% of gross pay, deducted from NET pay with no income-tax relief; employer 1.5% and State top-up 0.5%, capped at €80,000 earnings. Optional toggle, off by default.</li>
            <li>Overtime is contractual in Ireland — there is no statutory premium. The Sunday premium (Organisation of Working Time Act 1997, s.14) has no statutory percentage; it is a user input. Overtime pay is ordinary pay for Income Tax, USC and PRSI. The maximum average working week is 48 hours over 4 months, and there is no opt-out (unlike the UK).</li>
          </ul>
          <h3 className="mt-6 font-bold">Known limitations — read before relying on a result</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li><strong>USC reduced rates (medical-card holders and people aged 70+) are not modelled.</strong> Standard USC rates are applied to everyone.</li>
            <li><strong>The PRSI tapered credit (up to €12/week for weekly earnings €352.01–€424, and the fortnightly/monthly equivalents) is not applied</strong> — its full formula was not verified. Results in that band overstate PRSI by up to €12/week and carry a warning.</li>
            <li>The Single Person Child Carer Credit (€1,900), Home Carer Tax Credit, Rent Tax Credit and other credits are not included — only the Personal and Employee Tax Credits are. A single parent&apos;s result uses the higher €48,000 SRCOP but not the €1,900 credit.</li>
            <li>Normal pension contributions (tax relief at the marginal rate, age-related % limits, €115,000 earnings cap) are not modelled — MyFutureFund is the only pension in this version, and it works the opposite way (from net pay, no relief).</li>
            <li>MyFutureFund: the employee share is charged on full gross pay in this version. The NAERSA summary used caps employer and State contributions at €80,000 earnings but does not state an employee cap — results over €80,000 carry a warning to confirm the point.</li>
            <li>Emergency tax (40% with no credits for a new employee not registered with Revenue) is not modelled as a normal result — it is a registration issue, and the calculator flags it as a common payslip discrepancy.</li>
            <li>Results are estimates, not tax advice. Your employer&apos;s payroll system, benefits and tax credits can change the result.</li>
          </ul>
        </section>

        <section className="mt-6 rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)] md:p-8">
          <h2 className="text-xl font-bold">Australia — financial year 2025–26 (1 July 2025 – 30 June 2026)</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Dataset <strong>{AU_2026_DATASET_VERSION}</strong> · Rules verified <strong>{AU_2026_VERIFIED_AT}</strong> against the official sources below.
            Australia is an ANNUAL-LIABILITY system: the ATO works out tax on the year&apos;s taxable income, and employers withhold per pay period using the PAYG withholding schedules.
            This engine computes the annual liability and divides it by the pay periods. Per-pay figures are annual-liability estimates, NOT payslip PAYG withholding — the calculator says so on every result.
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-6">
            {AU_2026_SOURCES.map((s) => (
              <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="text-[var(--green-deep)] underline underline-offset-2">{s.label} ↗</a></li>
            ))}
          </ul>
          <h3 className="mt-6 font-bold">Key figures (2025–26)</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li>Resident income tax: nil to $18,200, 16% to $45,000, 30% to $135,000, 37% to $190,000, 45% above. Foreign residents: 30% from the first dollar — no tax-free threshold, no Low Income Tax Offset, no Medicare levy.</li>
            <li>Low Income Tax Offset (residents only, automatic, non-refundable): $700 up to $37,500, tapering to $325 at $45,000 and $0 at $66,667.</li>
            <li>Medicare levy: 2% of taxable income, with a shade-in for low incomes — single: no levy up to $28,011, full 2% above $35,013; between the two, the smaller of 2% of income and 10% of income above the lower threshold. Family thresholds rise per dependent child ($47,238 + $4,338/child lower, $59,047 + $5,423/child upper).</li>
            <li>HELP / HECS: the NEW marginal system from 2025–26 — nothing up to $67,000 of repayment income, then 15% of the income above $67,000, 17% above $125,000 (plus $8,700), 10% of total income above $179,285. The pre-2025–26 whole-income system (threshold $54,435) is not used.</li>
            <li>Superannuation Guarantee: 12% of ordinary time earnings from 1 July 2025, maximum base $62,500 per quarter ($250,000 a year) — employer-paid, shown for information only, never deducted from take-home pay.</li>
            <li>Overtime is award-based — there is no single statutory overtime rate. The dominant award pattern is 150% for the first 2 hours Monday–Saturday and 200% after that, Sunday 200%; every rate and hour band is a user input. Overtime is ordinary income for tax, Medicare and HELP; SG is generally not paid on it.</li>
          </ul>
          <h3 className="mt-6 font-bold">Known limitations — read before relying on a result</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li><strong>PAYG withholding is not implemented.</strong> Per-pay figures are the annual liability divided by the pay periods. Your employer withholds using the ATO PAYG tax tables each payday; the annual return reconciles the difference. Cross-check against your payslip or the ATO&apos;s Tax Withheld Calculator.</li>
            <li><strong>Medicare levy thresholds are disputed.</strong> A secondary source (WealthWorks, citing the Treasury Laws Amendment (Delivering an Efficient and Trusted Tax System) Act 2026) claims the 2025–26 single thresholds rose to $29,033 / $49,383, but the ATO page read on 2026-12-10 still shows $28,011 / $35,013. This engine uses the ATO figures — re-check the ATO before relying on a result near the thresholds.</li>
            <li><strong>Medicare Levy Surcharge (1%–1.5% without appropriate private hospital cover) is not included.</strong> Anyone without cover at the relevant income pays extra — the calculator says it is not included rather than charging 0% silently.</li>
            <li>The Seniors and Pensioners Tax Offset (income-tax offset) is not modelled — only the SAPTO Medicare thresholds are applied, so a retiree&apos;s income tax will be overstated.</li>
            <li>Working-holiday makers have a separate schedule (15% on the first $45,000) and are not supported — the calculator refuses them rather than applying resident or foreign-resident rates.</li>
            <li><strong>There is no 2026–27 mode yet.</strong> The 2026–27 income-tax rates (15% band) and HELP thresholds are verified and recorded in the dataset, but the ATO had not published the 2026–27 Medicare low-income thresholds at verification time, so the calculator offers financial year 2025–26 only.</li>
            <li>Salary-sacrifice concessional caps ($30,000 a year), Division 293 tax and reportable fringe benefits are not checked. Australia has no state income tax on wages; state payroll tax is an employer tax, never deducted from take-home pay.</li>
            <li>Results are estimates, not tax advice. Your employer&apos;s payroll system, deductions, private health cover and PAYG withholding can change the result.</li>
          </ul>
        </section>

        <section className="mt-6 rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)] md:p-8">
          <h2 className="text-xl font-bold">Singapore — Year of Assessment 2026 (income year 2025)</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Dataset <strong>{SG_2026_DATASET_VERSION}</strong> · Rules verified <strong>{SG_2026_VERIFIED_AT}</strong> against the official sources below.
            Singapore is a PRECEDING-YEAR ASSESSMENT system with NO MONTHLY WITHHOLDING: IRAS bills the following year, payable in up to 12 GIRO instalments.
            This calculator therefore shows two numbers on every result — &ldquo;in bank each month&rdquo; (gross less the employee CPF share) and &ldquo;set aside for tax&rdquo; (annual tax ÷ 12). Tax is never presented as a monthly deduction from pay.
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-6">
            {SG_2026_SOURCES.map((s) => (
              <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="text-[var(--green-deep)] underline underline-offset-2">{s.label} ↗</a></li>
            ))}
          </ul>
          <h3 className="mt-6 font-bold">Key figures (YA2026)</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li>Resident income tax on chargeable income: 0% to $20,000, 2% to $30,000, 3.5% to $40,000, 7% to $80,000, 11.5% to $120,000, 15% to $160,000, 18% to $200,000, 19% to $240,000, 19.5% to $280,000, 20% to $320,000, 22% to $500,000, 23% to $1,000,000, 24% above. No personal income tax rebate for YA2026.</li>
            <li>Personal reliefs, total capped at $80,000 a year: Earned Income Relief $1,000 below 55 / $6,000 at 55–59 / $8,000 at 60+, plus CPF Relief (your compulsory CPF contributions), plus any other reliefs you enter. Never treat gross salary as chargeable income — that overstates tax by roughly $1,000–$2,000 at typical salaries.</li>
            <li>CPF (2026): employee 20% / employer 17% at age 55 and below; 18% / 16% above 55–60; 12.5% / 12.5% above 60–65; 7.5% / 9% above 65–70; 5% / 7.5% above 70. Ordinary Wage ceiling $8,000/month; annual salary ceiling $102,000; CPF Annual Limit $37,740. Bonus / AWS is Additional Wages, CPF-able only up to the $102,000 ceiling. PRs in their 1st/2nd year pay graduated rates (age 55 and below); foreigners on Employment/S Pass pay no CPF.</li>
            <li>Non-residents: 15% flat or the resident rates on the full assessable income, whichever is higher, with no personal reliefs; director&apos;s fees 24% flat.</li>
            <li>Overtime (Employment Act Part IV): at least 1.5× the hourly basic rate — (12 × monthly basic salary) ÷ (52 × 44) — only for covered workers: non-workmen at basic salary $2,600/month or less, workmen at $4,500/month or less. Above those salaries, and for managers/executives, overtime is contractual. MOM&apos;s published example rounds the hourly rate to $13.60 (OT $40.80 for 2 hours at $2,600/month); the exact formula gives $13.64 (OT $40.92) — the $0.12 difference is MOM&apos;s rounding in their example.</li>
          </ul>
          <h3 className="mt-6 font-bold">Known limitations — read before relying on a result</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li><strong>Income tax is NOT withheld monthly.</strong> IRAS assesses the previous year&apos;s income and bills you the following year. The &ldquo;set aside for tax&rdquo; figure is what to put aside each period — it is not taken from your payslip.</li>
            <li><strong>Skills Development Levy (SDL) is not modelled.</strong> The 0.25% rate (up to $4,500/month) could not be verified on an official CPF/MOM page, so no figure is shown. It is an employer-only cost and never affects take-home pay.</li>
            <li><strong>CPF reduced rates for monthly ordinary wages of $750 or less are not modelled</strong> — the calculator refuses those wages rather than applying the full rates to a band where phased rates apply.</li>
            <li><strong>PR graduated CPF rates for ages over 55 in the 1st/2nd year, and platform-worker phased rates (2025–2029), are not modelled.</strong></li>
            <li><strong>Non-resident short-term employment (60 days or less in a calendar year) is exempt from Singapore income tax and is not modelled</strong> — a short-term non-resident would be charged tax here that IRAS does not levy. The calculator warns about this on every non-resident result.</li>
            <li>Spouse / child / parent reliefs, SRS and CPF cash top-ups are not itemised — enter them as &ldquo;other reliefs&rdquo; (total reliefs capped at $80,000).</li>
            <li><strong>There is no 2027 mode.</strong> The 2027 senior CPF rates (rising for ages above 55–65 from 1 January 2027) were announced but the exact table was not verified on cpf.gov.sg.</li>
            <li>Results are estimates, not tax advice. Your employer&apos;s payroll system, CPF status, reliefs and bonus can change the result.</li>
          </ul>
        </section>

        <section className="mt-6 rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)] md:p-8">
          <h2 className="text-xl font-bold">Germany — calendar year 2026</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Dataset <strong>{DE_2026_DATASET_VERSION}</strong> · Rules verified <strong>{DE_2026_VERIFIED_AT}</strong> against the official sources below.
            Lohnsteuer is NOT the §32a tariff applied to gross pay: withholding follows the BMF Programmablaufplan (PAP), machine version (Anlage 1) — gross minus the €1,230 Arbeitnehmer-Pauschbetrag, the €36 Sonderausgaben-Pauschbetrag and the Vorsorgepauschale gives the zvE, and the §32a tariff is applied to that. The Vorsorgepauschale is NOT your actual social insurance: its health part uses the reduced KV rate of 7.0% (not the 7.3% actually paid), and the unemployment part is only added when KV+PV+AV together stay within €1,900.
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-6">
            {DE_2026_SOURCES.map((s) => (
              <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="text-[var(--green-deep)] underline underline-offset-2">{s.label} ↗</a></li>
            ))}
          </ul>
          <h3 className="mt-6 font-bold">Key figures (2026)</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li>Grundfreibetrag €12,348 (single) / €24,696 (splitting). §32a: 14% rising to 24% to €17,799, 24% to 42% to €69,878, 42% to €277,825, 45% above. Steuerklassen: I/II/IV Grundtarif; III Splittingtarif (2 × tax on half the zvE); V Grundtarif with NO Grundfreibetrag; VI not implemented. Kl. II adds the Entlastungsbetrag (€4,260 + €240 per further child).</li>
            <li>Social insurance (employee): RV 9.3% and AV 1.3% to the €101,400 ceiling (€8,450/month); KV 7.3% + half the Zusatzbeitrag (2026 average 2.9%) and PV 1.8% with children / 2.4% childless from age 23 (less 0.25pp per child from the second under 25; +0.5pp in Sachsen) to the €69,750 ceiling (€5,812.50/month). Above the €77,400 Jahresarbeitsentgeltgrenze, private health insurance is an option — not modelled.</li>
            <li>Soli: 5.5% of the (fictitious) Lohnsteuer, only above the Freigrenze (€20,350 single / €40,700 splitting), with the 11.9% Gleitzone. Church tax: 8% in Bayern/Baden-Württemberg, 9% elsewhere — optional toggle only, never a default. Soli and church tax are computed on a fictitious Lohnsteuer that deducts the Kinderfreibetrag (€4,878 per child per parent) from the zvE.</li>
            <li>Minijob (≤ €603/month) is a separate regime and is not modelled — the calculator refuses those salaries. Midijob (€603.01–€2,000/month, Übergangsbereich) IS modelled with the statutory reduced assessment bases (factor F 2026 = 0.6619, §20 Abs. 2a SGB IV).</li>
            <li>Overtime: there is no statutory premium in Germany — the multiplier comes from the contract or Tarifvertrag (commonly 25%). Overtime pay is fully taxable and subject to social insurance. No statutory 13th month.</li>
          </ul>
          <h3 className="mt-6 font-bold">Known limitations — read before relying on a result</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li><strong>The BMF online calculator (bmf-steuerrechner.de) was NOT run directly.</strong> It is an interactive form. These figures follow the machine PAP (Anlage 1) formulas and match the worked examples cross-checked against three independent PAP calculators — but if your payslip differs, check it against the BMF calculator before relying on this result.</li>
            <li><strong>Do not use the table PAP (Anlage 2) as a check:</strong> it gives €9,514 at €60,000 Kl. I (€125 more than the machine PAP) because the tables ignore the childless PV surcharge in the Vorsorgepauschale. A BMF summary-page snippet showing €9,809 for the same salary does not reconcile with either value.</li>
            <li><strong>Midijob factor F 2026 = 0.6619 was corroborated by five independent sources citing BMAS / Deutsche Rentenversicherung, but was NOT read directly on a BMAS page.</strong> The Midijob Vorsorgepauschale is computed from the reduced assessment bases (your actual contributions) — an approximation.</li>
            <li><strong>Church-tax capping (Kappung) is not modelled</strong> — it varies by Land and church (roughly 2.75–4% of the zvE; none in Bavaria), so church tax may be lower than shown.</li>
            <li><strong>Steuerklasse VI is not implemented</strong> (the special §39b formula) — it throws instead of showing a wrong figure. Kl. IV Faktorverfahren, private health insurance, 13th month / sonstige Bezüge and the Fünftelregelung are not modelled either.</li>
            <li>Monthly figures are the annual PAP amounts divided by 12 — a payroll run computes the monthly Lohnsteuer directly from the monthly zvE, so a payslip can differ by a few euros over the year.</li>
            <li>Results are estimates, not tax advice. Your employer&apos;s payroll system, tax class, health fund and benefits can change the result.</li>
          </ul>
        </section>

        <section className="mt-6 rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)] md:p-8">
          <h2 className="text-xl font-bold">France — calendar year 2026</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Dataset <strong>{FR_2026_DATASET_VERSION}</strong> · Rules verified <strong>{FR_2026_VERIFIED_AT}</strong> against the official sources below.
            “2026” is ambiguous in France: the barème 2026 applies to revenus 2025, declared and taxed in 2026 (loi n° 2026-103 du 19 fév. 2026, art. 4). This engine applies that barème to the salary entered as the year&apos;s income, as the official impots.gouv.fr simulator does for the current year. The calculation runs in five separate steps — employee contributions, salaire net imposable, revenu net imposable, impôt sur le revenu, then the prélèvement à la source (withholding on account) — and never presents the withholding as the final tax.
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-6">
            {FR_2026_SOURCES.map((s) => (
              <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="text-[var(--green-deep)] underline underline-offset-2">{s.label} ↗</a></li>
            ))}
          </ul>
          <h3 className="mt-6 font-bold">Key figures (2026)</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li>Barème per part (CGI art. 197): 0% to €11,600, 11% to €29,579, 30% to €84,577, 41% to €181,917, 45% above. Parts: single 1; single parent 1 + 0.5 (parent isolé) + children parts; couple 2 + children parts (+0.5 for each of the first two children, +1 from the third). RNI and IR are rounded to the nearest euro.</li>
            <li>Quotient familial capped (plafonnement, CGI art. 197): the advantage of the extra parts over the base parts is capped at €1,807 per demi-part — €4,262 for a single parent&apos;s first child. Décote: single €897 − 45.25% × impôt brut (applies when impôt brut &lt; €1,982); couple €1,483 − 45.25% × impôt brut (applies when impôt brut &lt; €3,277); never below €0. Both figures were re-verified against the CGI art. 197 text and the official economie.gouv.fr / service-public.gouv.fr pages in this build.</li>
            <li>Abattement 10% frais professionnels: min €509, max €14,555. Salaire net imposable = net avant impôt + CSG non déductible (2.4 pts) + CRDS (0.5%).</li>
            <li>Employee contributions (secteur privé): vieillesse 6.90% up to 1 PMSS (€4,005/mo) + 0.40% on the whole salary; retraite complémentaire Agirc-Arrco 3.15% (T1) / 8.64% (T2, 1–8 PMSS) + CEG 0.86% / 1.08% + CET 0.14% above 1 PMSS; APEC 0.024% for cadres only (up to 4 PMSS, €16,020/mo); CSG 9.2% (6.8 pts déductible + 2.4 pts non déductible) + CRDS 0.5% on 98.25% of the brut up to €192,240/yr, 100% above. PASS 2026: €48,060/yr. Employee maladie and chômage are 0% — employer-only.</li>
            <li>PAS (prélèvement à la source): withholding on account, regularised on the return. Taux personnalisé ≈ annual IR ÷ 12; taux neutre from the métropole grid in force from 1 May 2026 (BOFiP BOI-BAREME-000037), applied to the monthly net imposable. The annual IR is the same either way — only the timing changes.</li>
            <li>SMIC 2026 changed three times: €12.02/h (€1,823.03/mo) Jan–May, €12.31/h (€1,867.02/mo) Jun–Nov, €12.51/h (€1,897.35/mo) Dec. The calculator is date-aware — pick the month your salary applies to. The official SMIC net for Jan–May (€1,443.11/mo) is reproduced exactly.</li>
            <li>Overtime: legal week 35 h; +25% for the first 8 overtime hours (36th–43rd), +50% from the 44th — never a flat 1.5×. IR exemption up to €7,500/yr of net taxable overtime pay (CGI art. 81 quater). Overtime pay carries the ordinary social contributions. No statutory 13th month.</li>
          </ul>
          <h3 className="mt-6 font-bold">Known limitations — read before relying on a result</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li><strong>Alsace-Moselle employee maladie surcharge (1.30%) is not modelled</strong> — it is reported by secondary sources only and was not verified on an official page. Results for Alsace-Moselle understate deductions by up to 1.30% of gross.</li>
            <li><strong>Overtime contribution reduction (Code de la sécurité sociale L241-17) is not modelled</strong> — the rates and conditions were not verified, so overtime pay is charged the ordinary employee contributions here and a real payslip may be slightly higher. The IR exemption (up to €7,500/yr) IS applied.</li>
            <li><strong>CDHR (contribution différentielle sur les hauts revenus, 20% minimum tax above €250,000 RFR single / €500,000 couple) is not modelled</strong> — it was seen only in secondary summaries. Above those thresholds IR will be understated.</li>
            <li><strong>The taux neutre grid is métropole only, from 1 May 2026.</strong> The January–April 2026 grid is not in this dataset, and the overseas grids (Guadeloupe/Réunion/Martinique, Guyane/Mayotte) are not modelled.</li>
            <li><strong>Tax reductions and credits (donations, childcare, home services, etc.) and the frais réels alternative to the 10% abattement are not modelled.</strong> Mutuelle / prévoyance are employer-specific and not modelled. The €1,079 cap for art. 195 demi-parts (invalidity, veterans) is not modelled.</li>
            <li>Monthly figures are the annual amounts divided by 12 — a payroll run computes the monthly PAS from the monthly net imposable, so a payslip can differ by a few euros over the year. The SMIC net imposable in the worked example is €1,495.06 here vs €1,495.05 in the research file (a €0.01 monthly-rounding difference; the IR result, €0, is unaffected).</li>
            <li>Results are estimates, not tax advice. Your employer&apos;s payroll system, benefits and household situation can change the result.</li>
          </ul>
        </section>

        <section className="mt-6 rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)] md:p-8">
          <h2 className="text-xl font-bold">Netherlands — calendar year 2026</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Dataset <strong>{NL_2026_DATASET_VERSION}</strong> · Rules verified <strong>{NL_2026_VERIFIED_AT}</strong> against the official sources below.
            The Belastingdienst Table 1 (brackets) and Table 2a/2b (tax credits) were re-read directly in this build — every figure matches the official tables.
            This engine computes the ANNUAL Box 1 liability and divides it by the pay periods. Per-pay figures are annual-liability estimates, NOT the monthly loonheffing your employer withholds with the payroll tables — the calculator says so on every result, and the annual return reconciles the difference.
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-6">
            {NL_2026_SOURCES.map((s) => (
              <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="text-[var(--green-deep)] underline underline-offset-2">{s.label} ↗</a></li>
            ))}
          </ul>
          <h3 className="mt-6 font-bold">Key figures (2026)</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li>Box 1 (werk en woning): 35.75% to €38,883, 37.56% to €78,426, 49.50% above. Bracket 1 is income tax 8.10% + national insurance 27.65% (AOW 17.90% + Anw 0.10% + Wlz 9.65%); brackets 2–3 are income tax only — the national-insurance cap is reached at €38,883. At AOW age all year, bracket 1 is 17.85% (no AOW premium); born before 1 January 1946, bracket 1 runs to €41,123.</li>
            <li>Heffingskortingen on the taxable wage: algemene heffingskorting max €3,115 up to €29,736, phasing out 6.398% above it, €0 at €78,426; arbeidskorting max €5,685 at €45,592 (8.324% to €11,965, 31.009% to €25,845, 1.950% to €45,592), phasing out 6.510% above it, €0 at €132,920. Credits reduce the tax due, never below €0. The phase-outs make the marginal rate about 50.5% at €60,000 (37.56% + 6.398% + 6.510%) — that number falls out of the model, it is not hard-coded.</li>
            <li>Vakantiegeld (vakantiebijslag): statutory minimum 8% of gross wage (WML art. 15), accrued June–May, paid usually in May/June, at least once a year, paid out on leaving. The calculator asks whether the salary entered includes it or excludes it — a €60,000 salary excluding it is €64,800 of taxable pay. Monthly net is the annual net ÷ 12 (average); regular monthly pay is lower, because the vakantiegeld arrives as a lump sum.</li>
            <li>30% ruling (optional toggle, never a default): up to 30% of the wage tax-free as extraterritorial-costs reimbursement, max €78,600 at a salary ≥ €262,000 (WNT cap); the taxable wage excluding the reimbursement must be more than €48,013, or €36,497 if under 30 with a Dutch/equivalent master&apos;s degree. Decision lasts max 5 years; the employer must apply to the Belastingdienst.</li>
            <li>Pension is an input only, never a default %: the employee contribution is deducted from gross pay before Box 1 tax (maximum pensionable wage €137,800 is a cap, not a rate). Employer Zvw (werkgeversheffing) 6.10%, capped at €79,409/yr — an employer cost, never deducted. WW / WIA / ZW (UWV schemes) are employer-paid only; no employee % exists.</li>
            <li>Overtime: there is NO statutory premium in the Netherlands. Every hour must be paid at least at minimum wage; any premium (commonly 125–150% in CAOs, or time off in lieu) comes from the contract or CAO. The Working Hours Act caps hours at 12 per shift, 60 per week and an average of 48 per week over 16 weeks. No statutory 13th month.</li>
          </ul>
          <h3 className="mt-6 font-bold">Known limitations — read before relying on a result</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li><strong>The exact Rijksoverheid pages for vakantiegeld and overtime were NOT directly opened.</strong> The 8% minimum, the June payment, the 3× minimum-wage ceiling (€7,011/month from 1 July 2026) and the no-statutory-overtime-premium rule are corroborated by several independent secondary sources citing the Wet Minimumloon en Minimumvakantiebijslag (art. 15/17) and the Arbeidstijdenwet — but no rijksoverheid.nl URL is cited anywhere, because none was verified. Above €7,011 a month the statutory 8% is only guaranteed up to that ceiling; the calculator applies 8% to the full salary, as most contracts and CAOs do, and warns above the ceiling.</li>
            <li><strong>The AOW transition year is not modelled.</strong> Reaching AOW age during 2026 makes the first-bracket rate month-dependent (Belastingdienst month table, not verified) — the calculator refuses it rather than applying the 17.85% AOW-age rate for the whole year. AOW age itself depends on date of birth (SVB table); the calculator takes the status as an input.</li>
            <li><strong>No Zvw 4.85% employee deduction and no WW/WIA employee deduction — by design.</strong> The 4.85% Zvw withholding in Belastingdienst Table 12 applies to specific non-regular-employee categories, not to a regular employee&apos;s payslip; the Zvw werkgeversheffing (6.10%) and the UWV schemes are employer-paid only. The employee&apos;s own health-insurance premium is paid directly to the insurer and is not a payroll item.</li>
            <li><strong>Monthly figures are annual averages, not payslip figures.</strong> Loonheffing is withheld with the payroll tables each payday, and one-off payments (vakantiegeld, 13th month, bonus) are withheld with the special-remuneration table (bijzonder tarief) — a timing difference reconciled at filing. The calculator does not model the special rate as the annual tax on those payments.</li>
            <li><strong>Other heffingskortingen (ouderenkorting, jonggehandicaptenkorting €923 and others) are not modelled</strong> — only the algemene heffingskorting and the arbeidskorting are. The 13th month is not statutory. The reported 2027 change of the 30% ruling to 27% is unverified on an official page — no 2027 mode.</li>
            <li>Results are estimates, not tax advice. Your employer&apos;s payroll system, pension scheme, CAO and benefits can change the result.</li>
          </ul>
        </section>

        <section className="mt-6 rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)] md:p-8">
          <h2 className="text-xl font-bold">Italy — calendar year 2026</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Dataset <strong>{IT_2026_DATASET_VERSION}</strong> · Rules verified <strong>{IT_2026_VERIFIED_AT}</strong> against the official sources below.
            The calculation runs in eight separate steps — INPS, imponibile, IRPEF lorda, detrazioni, cuneo fiscale, trattamento integrativo, IRPEF netta, then the addizionali — and never presents the surcharges as current-month deductions: they are withheld the FOLLOWING year, in 11 instalments from January to November (plus a 30% comunale acconto), so the monthly cash pay in 2026 does not include the 2026 surcharges at all.
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-6">
            {IT_2026_SOURCES.map((s) => (
              <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="text-[var(--green-deep)] underline underline-offset-2">{s.label} ↗</a></li>
            ))}
          </ul>
          <h3 className="mt-6 font-bold">Key figures (2026)</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li>IRPEF (art. 11 TUIR, L. 199/2025): 23% to €28,000, 33% to €50,000 (cut from 35% by Budget Law 2026), 43% above. At €50,000 the gross tax is €13,700; at €60,000 it is €18,000.</li>
            <li>Detrazione per lavoro dipendente (art. 13 TUIR): €1,955 to €15,000; 1,910 + 1,190 × (28,000 − reddito)/13,000 to €28,000; 1,910 × (50,000 − reddito)/22,000 to €50,000; €0 above; + €65 for reddito €25,000–€35,000. The €690 / €1,380 minimum in art. 13 c. 1 attaches only to the ≤ €15,000 band (and only binds for part-year work) — it does NOT floor the tapering bands: at €50,000 the detrazione is €0.00, verified against the TUIR art. 13 text.</li>
            <li>Cuneo fiscale (L. 207/2024, structural since L. 199/2025): reddito ≤ €20,000 gets a tax-free somma esente added to the net — 7.1% of the employment income to €8,500, 5.3% to €15,000, 4.8% to €20,000 (the band is chosen on the RAL, not on the imponibile); reddito €20,001–€32,000 gets a further detrazione of €1,000 flat, phased out to €40,000. It is a fiscal benefit, not a contribution cut — INPS is charged in full.</li>
            <li>Trattamento integrativo (ex Bonus Renzi, DL 3/2020): up to €1,200/yr, tax-free, paid by the employer — but only when the conditions are met: ≤ €15,000 reddito if the gross tax exceeds the lavoro detrazione minus €75; €15,001–€28,000 only the excess of the listed detrazioni over the gross tax, capped at €1,200; €0 above €28,000. It is NOT a flat €100/month: at a €30,000 RAL it is €0, not €1,200.</li>
            <li>INPS employee (Circ. 6, 30 Jan 2026): 9.19% standard (9.49% CIGS, 5.84% apprentices) + 1% IVS on pay above €56,224/yr, capped at the €122,295 massimale for workers first insured after 31 Dec 1995 (pre-1996 workers have no massimale).</li>
            <li>Addizionale regionale (MEF 2026 tables, on the same imponibile as IRPEF, no detrazioni of its own): Lombardia 1.23 / 1.58 / 1.72 / 1.73%; Emilia-Romagna 1.33 / 1.93 / 2.78 / 3.33%; Campania 1.73 / 2.96 / 3.20 / 3.33%; Puglia 1.33 / 2.13 / 3.23 / 3.33%; Toscana 1.42 / 1.43 / 3.32 / 3.33%; Veneto, Sicilia, Sardegna and Basilicata 1.23% flat. Lazio is special: an imponibile up to €28,000 is charged 1.73% on the whole income (€484.40 at €28,000); above €28,000 the ordinary scale (1.73% to €15,000, 3.33% above) applies from the first euro — €692.43 at €28,001, softened by a €60 detrazione to €632.43 for €28,001–€30,000. Addizionale comunale: Milano 0.8% flat, exempt up to €23,000 imponibile — above it the 0.8% applies to the whole imponibile (€184.01 at €23,001), not just the part above it.</li>
            <li>Surtaxes are NOT due at all when the IRPEF netta of the year is zero. Mensilità: the RAL already includes the 13th month (tredicesima); the 14th month exists only if the CCNL provides it. TFR accrues at ≈ 6.91% of gross (RAL ÷ 13.5, less the 0.50% INPS fund contribution) — an accrued liability paid on termination, never in monthly pay.</li>
            <li>Overtime: there is NO statutory premium in Italy. D.Lgs. 66/2003: normal week 40 h, average max 48 h incl. overtime, 250 h/yr cap if the CCNL is silent. The premium comes from the CCNL (typical: 25% first hour / 35% after, 50% festive/night). No statutory national minimum wage — pay floors are set by the CCNL.</li>
          </ul>
          <h3 className="mt-6 font-bold">Known limitations — read before relying on a result</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li><strong>The Agenzia delle Entrate &quot;Aliquote e calcolo dell&apos;Irpef&quot; page itself was NOT directly fetched.</strong> The 23/33/43% scale is corroborated by the Budget Law text (L. 199/2025 art. 1 c. 3) via CNA, Ipsoa and calcbloc — all citing that page (upd. 13 Jan 2026) — but no agenziaentrate.gov.it URL is cited anywhere, because none was verified.</li>
            <li><strong>The employer INPS rate is UNVERIFIED</strong> (secondary claims conflict, ~24% vs ~29–32%) — no employer-cost figure is shown. The OT substitute tax (15% on night/holiday/rest-day/shift supplements, up to €1,500/yr, and 5% on CCNL pay rises, L. 199/2025) was not verified for scope and is NOT modelled — overtime pay is taxed here as ordinary income, so a real payslip may be slightly higher.</li>
            <li><strong>Regions whose 2026 bands were not verified are not offered</strong> (Friuli-Venezia Giulia, Molise, Umbria, Liguria, Marche, Piemonte, Trentino-Alto Adige, Valle d&apos;Aosta, Abruzzo, Calabria) — the calculator offers a user-entered flat rate for them instead of copying another region&apos;s rates. The Milano comunale 2026 delibera was not published (2025 rates stay in force per L. 207/2024 commi 751–752) — the 0.8% rate and €23,000 exemption were re-verified on the Comune di Milano page in this build.</li>
            <li><strong>Spouse and other dependants&apos; detrazioni are not modelled</strong> — the exact phase-out formulas were not verified. Children 21–29 are modelled (up to €950 each, scaled); children under 21 have no IRPEF detrazione (replaced by the INPS Assegno Unico, paid by INPS, not in the payslip). The children detrazione shown is the FULL amount — it is normally split 50/50 between parents.</li>
            <li><strong>Reddito over €200,000:</strong> L. 199/2025 provides a proportional reduction of the detrazioni that cancels the benefit of the 33% band — the exact mechanism was not verified, so it is NOT modelled; results above €200,000 may overstate the detrazioni. The Budget 2027 draft (33% band to €55,000) is a draft, not law — no 2027 mode.</li>
            <li><strong>Research-file correction:</strong> the research worked example IT-2 prints a netto of €23,425.54, but its own detrazione intermediate is off by €0.02 (1,910 + 1,190 × 757/13,000 + 65 = €2,044.29, not €2,044.31). This engine follows the formula, so IT-2 is €23,425.52; the independent cross-check (cvbooster.ai) gives €23,425.49 — all three agree within €0.05. Art. 13 c. 6 takes the decreasing ratio to four decimal places in the letter of the law; the worked examples use the full ratio (IT-1 would move €0.07 with the four-decimal ratio).</li>
            <li>Monthly figures are the annual net ÷ 13 (or ÷ 14) — an average. The 13th month is paid in December, so regular monthly pay is lower and the December payslip is higher. The surcharges are withheld the following year, so 2026 monthly cash pay is higher than the average shown here by roughly the surcharges ÷ 13.</li>
            <li>Results are estimates, not tax advice. Your employer&apos;s payroll system, CCNL, pension fund and benefits can change the result.</li>
          </ul>
        </section>

        <section className="mt-6 rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)] md:p-8">
          <h2 className="text-xl font-bold">Spain — calendar year 2026</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Dataset <strong>{ES_2026_DATASET_VERSION}</strong> · Rules verified <strong>{ES_2026_VERIFIED_AT}</strong> against the official sources below.
            The calculation runs in six separate steps — Social Security, rendimiento neto, art. 20 reduction, base liquidable, cuota íntegra (state + autonomous, each less its own mínimo), DA 61ª deduction — and then shows TWO tax figures: the annual liability (settled on Renta) and the retención (what your employer actually withholds each month with the common art. 101 scale). They differ in every CCAA except the reference mode, because the employer uses the common scale, not your community&apos;s scale.
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-6">
            {ES_2026_SOURCES.map((s) => (
              <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="text-[var(--green-deep)] underline underline-offset-2">{s.label} ↗</a></li>
            ))}
          </ul>
          <h3 className="mt-6 font-bold">Key figures (2026)</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li>IRPF state scale (Ley 35/2006 art. 63): 9.5% to €12,450, 12% to €20,200, 15% to €35,200, 18.5% to €60,000, 22.5% to €300,000, 24.5% above — on the base liquidable, not on gross salary. Withholding scale (art. 101.1): 19% / 24% / 30% / 37% / 45% / 47% on the same thresholds — the combined reference scale. AEAT algorithm version 10 Sept 2026 pinned; the tipo de retención is the cuota ÷ the annual salary, truncated to two decimals (19.3625% becomes 19.36%, never 19.37%).</li>
            <li>Mínimo personal y familiar (arts. 56–61): €5,550 contribuyente (+€1,150 over 65, +€1,400 more over 75; children €2,400 / €2,700 / €4,000 / €4,500, +€2,800 per child under 3). The mínimo is NOT subtracted from the base: each half&apos;s scale is applied to the base, then the same scale applied to that half&apos;s mínimo is deducted from the cuota (art. 63.1.2º). The communities raise the mínimo for their half — Madrid €5,956.65, Valencia €6,105, Andalucía €5,790, Galicia €5,789; Cataluña applies the state amounts.</li>
            <li>Verified autonomous scales (2026): Andalucía 9.5% to €13,000, 12% to €21,100, 15% to €35,200, 18.5% to €60,000, 22.5% above (Ley 5/2021 art. 23); Cataluña 9.5% to €12,500, 12.5% to €22,000, 16% to €33,000, 19% to €53,000, 21.5% to €90,000, 23.5% to €120,000, 24.5% to €175,000, 25.5% above (Código tributario art. 611-1, Decreto-ley 5/2025 — confirmed on the official Ministry of Finance Tributación Autonómica 2026 document); Galicia 9% to €12,985.35, 11.65% to €21,068.60, 14.9% to €35,200, 18.4% to €60,000, 22.5% above; Madrid 8.5% to €13,362.22, 10.7% to €19,004.63, 12.8% to €35,425.68, 17.4% to €57,320.40, 20.5% above (Decreto Legislativo 1/2010 art. 1, red. Ley 13/2023); Comunitat Valenciana 11 tramos, 8.8% to €12,000 … 29.35% above €200,000 (Ley 13/1997 art. 2, red. Ley 5/2026 art. 18, effects from 1 Jan 2026 — the NEW 2026 scale, not the 2025 9%–29.5% scale). With a €30,000 salary the IRPF is €4,598.02 in Madrid, €4,743.06 in Valencia, €4,794.60 in Galicia, €4,862.45 in Andalucía and €4,958.75 in Cataluña, against €4,926.00 on the reference scale — all five reproduced exactly by this engine.</li>
            <li>Art. 20 reducción por rendimientos del trabajo (RDL 4/2024): €7,302 when the net work income (gross − Social Security, before the €2,000) is up to €14,852, then €7,302 − 1.75× the excess to €17,673.52, then €2,364.34 − 1.14× the excess, €0 at €19,747.50. Otros gastos deducibles (art. 19.2.f): €2,000 a year for every employee.</li>
            <li>DA 61ª low-income deduction (RDL 5/2026): €590.89 when the gross is up to €17,094 (the SMI), tapering 0.2× the excess to €0 at €20,048.45 — so an SMI-only earner ends with €0 annual IRPF. SMI 2026 (RDL 126/2026): €17,094 a year, €1,221 a month in 14 pagas, €1,424.50 a month prorated in 12.</li>
            <li>Employee Social Security (Orden PJC/297/2026): 6.50% indefinite (CC 4.70% + desempleo 1.55% + formación profesional 0.10% + MEI 0.15%), 6.55% fixed-term (desempleo 1.60%), on a monthly base of gross ÷ 12 (the prorrata of the pagas extraordinarias is always in the base), capped at €5,101.20 a month (€61,214.40 a year), plus the solidaridad contribution (0.19% to €67,335.84 a year, 0.21% to €91,821.60, 0.24% above). FOGASA (0.20%) and AT/EP are employer-only and never in the employee total. Paid overtime bears an additional 4.70% employee contribution (non-fuerza-mayor).</li>
            <li>Pagas: 14 pagas (12 ordinary + 2 pagas extraordinarias) is the legal default (ET art. 31). The Social Security is paid in the 12 ordinary months, so the extra pays carry NO Social Security — but they DO carry withholding at the same tipo. With 12 pagas (prorrateo, only if the convenio allows it) the extras are spread into the 12 monthly pays. The annual figures are identical either way.</li>
            <li>Overtime: there is NO statutory premium in Spain. ET art. 35: hours over the maximum ordinary working day (40 h/week average per year), cap 80 h/year, voluntary unless the convenio/contract makes it obligatory. The premium comes from the convenio (common: 25% / 50% / 75%) — never hard-coded 1.5×.</li>
          </ul>
          <h3 className="mt-6 font-bold">Known limitations — read before relying on a result</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li><strong>Only five CCAA scales are verified.</strong> The other 10 common-regime communities (Aragón, Asturias, Baleares, Canarias, Cantabria, Castilla y León, Castilla-La Mancha, Extremadura, La Rioja, Murcia) are not offered — their 2026 scales were not verified, and the calculator will not copy another community&apos;s scale. Extremadura changed its first two rates in 2026 — unverified here, so it is NOT offered. The reference scale (state = autonomous, art. 65) is an illustration only, never a real community&apos;s result.</li>
            <li><strong>País Vasco and Navarra are foral and excluded entirely</strong> — own IRPF scales, never the common scale. Ceuta and Melilla (50% deduction) are also not modelled.</li>
            <li><strong>CCAA deducciones are NOT modelled</strong> (e.g. Madrid&apos;s 23 deductions, Cataluña&apos;s 13 + 4 rural deductions, Valencia&apos;s 32) — only the scales and the mínimos. If you are entitled to one, you pay less than this result. Joint taxation (declaración conjunta), savings income (base del ahorro, art. 66 scale), autónomo/RETA, employer Social Security and pension-plan contributions are also not modelled.</li>
            <li><strong>The SMI withholding figure:</strong> the engine&apos;s tipo for an SMI earner is 3.45% (cuota €590.89 ÷ €17,094, truncated), derived from the AEAT algorithm&apos;s own arithmetic. One secondary source (TaxDown) quotes ~3.06% — that figure was not re-derived from the AEAT algorithm PDF in this pass and does not match the algorithm&apos;s arithmetic, so the engine uses its own 3.45% and notes the discrepancy. The ES-3 worked example is annual-liability only and is unaffected.</li>
            <li><strong>Rounding:</strong> the total cuota is rounded once from the unrounded sum (the same rule the Canada adapter follows) — rounding each half separately would drift the total by €0.01 in the SMI case (state half 8,659.95 × 9.5% = €822.69525 rounds up to €822.70, so two halves give €590.90 where the combined 19% gives €590.89). The solidaridad total is likewise rounded once, not band by band (€38.23 at €80,000, not €38.22).</li>
            <li><strong>Andalucía scale conflict:</strong> one secondary source (globaltool.eu) prints a different Andalucía scale (14.80% in the €20,200–€35,200 band, 24.5% above €300,000); three sources agree on the version used here (9.5% / 12% / 15% / 18.5% / 22.5%, thresholds €13,000 / €21,100), so the globaltool version is treated as an error and not used. The Junta announced a further Andalucía cut on 5 Oct 2026 for incomes to €60,000; it was not approved by 23 Oct 2026 — the calculator uses the scale in force.</li>
            <li>Ascendientes (parents/grandparents in your care) and disability mínimos are not modelled — only the contribuyente, age and children mínimos. The children mínimo shown is the FULL amount — normally split 50/50 between parents (art. 61). The 2% minimum withholding tipo for contracts under one year (AEAT) is not modelled; the result assumes an indefinite, full-year contract. Fuerza-mayor overtime (2.00% employee additional Social Security) is not modelled — the 4.70% non-fuerza-mayor rate is applied to all paid overtime.</li>
            <li>Monthly figures are the annual net ÷ 14 (or ÷ 12) — an average. The ordinary month is lower and the extra-pay months are higher. The 2027 SMI (€1,286/month, RD 1013/2026) is out of scope for 2026 — no 2027 mode.</li>
            <li>Results are estimates, not tax advice. Your employer&apos;s payroll system, convenio colectivo, pension plan and benefits can change the result.</li>
          </ul>
        </section>

        <section className="mt-6 rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)] md:p-8">
          <h2 className="text-xl font-bold">India — FY 2025–26 (Assessment Year 2026–27)</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Dataset <strong>{IN_2026_DATASET_VERSION}</strong> · Rules verified <strong>{IN_2026_VERIFIED_AT}</strong> against the official sources below.
            The calculation runs in six separate steps — gross + overtime, income tax under BOTH regimes side by side, surcharge with marginal relief + 4% cess, EPF, ESI, professional tax — and then shows the in-hand salary. The monthly tax figure is the annual liability ÷ 12 — an estimate of the TDS your employer deducts (s.192), not a statutory monthly table; the final liability is settled when you file your return. Amounts are shown in Indian digit grouping (lakh / crore), e.g. ₹13,64,100 — never Western grouping.
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-6">
            {IN_2026_SOURCES.map((s) => (
              <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="text-[var(--green-deep)] underline underline-offset-2">{s.label} ↗</a></li>
            ))}
          </ul>
          <h3 className="mt-6 font-bold">Key figures (FY 2025–26)</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li>New regime (s.115BAC, default): nil to ₹4 lakh, 5% to ₹8 lakh, 10% to ₹12 lakh, 15% to ₹16 lakh, 20% to ₹20 lakh, 25% to ₹24 lakh, 30% above — the same slabs for all ages. Standard deduction ₹75,000 for salaried individuals. §87A rebate up to ₹60,000 for residents whose taxable income is ₹12 lakh or less, so the tax is nil; just above ₹12 lakh, marginal relief caps the tax at the excess over ₹12 lakh (₹12.5 lakh of taxable income pays ₹50,000 of tax, not ₹67,500). The slabs, rebate and surcharge were read directly on the Income Tax Department&apos;s AY 2026-27 rates page in this build.</li>
            <li>Old regime (opt-in): nil to ₹2.5 lakh, 5% to ₹5 lakh, 20% to ₹10 lakh, 30% above (nil to ₹3 lakh for 60–79, nil to ₹5 lakh for 80+). Standard deduction ₹50,000. HRA exemption (s.10(13A), Rule 2A — least of HRA received, rent paid − 10% of basic + DA, and 50% of basic + DA in a metro / 40% elsewhere; metros for FY 2025-26 are Delhi, Mumbai, Kolkata and Chennai only). §80C capped at ₹1,50,000 (your EPF contribution counts toward it). §87A rebate up to ₹12,500 at taxable income up to ₹5 lakh, with no marginal relief.</li>
            <li>Surcharge on the tax: 10% above ₹50 lakh, 15% above ₹1 crore, 25% above ₹2 crore, 25% above ₹5 crore in the new regime (capped) but 37% in the old regime — with marginal relief at each threshold (tax + surcharge capped at the tax at the threshold plus the excess income; at ₹51 lakh of taxable income the surcharge is cut from ₹1,11,000 to ₹70,000). Health &amp; Education Cess: 4% of (tax + surcharge).</li>
            <li>EPF: employee and employer each pay 12% of PF wages (basic + DA). Wage ceiling ₹25,000/month from 17 Sep 2026 (Ministry of Labour Notification S.O. 5109(E), read directly on the Gazette PDF in this build) — ₹3,000/month at the ceiling; ₹15,000/month before that, selectable for FY 2025-26 payslips. The employer&apos;s 12% is split 8.33% to EPS (capped at the ceiling) + 3.67% to EPF; the employee&apos;s whole 12% goes to EPF. Capped vs full-basic is a toggle — never assumed silently.</li>
            <li>ESI: employee 0.75%, employer 3.25% of gross wages — but only when covered: monthly gross up to ₹21,000 (₹25,000 for persons with disability). The ceiling is a coverage test, not a cap on the base: a covered employee contributes on full gross wages; above the ceiling the contribution is ₹0. A mid-period crossing keeps the employee covered until the end of that 6-month contribution period (Apr–Sep / Oct–Mar).</li>
            <li>Professional tax (state levy, art. 276 cap ₹2,500/year): Maharashtra — men nil to ₹7,500/month, ₹175 to ₹10,000, ₹200/month (₹300 in February) above; women nil to ₹25,000/month, ₹200/month (₹300 in February) above. Karnataka — nil below ₹25,000/month, ₹200/month (₹300 in February) at ₹25,000 and above (threshold raised ₹15,000 → ₹25,000 in 2023, February ₹300 added by Act 33 of 2025 from 1 Apr 2025). West Bengal — nil to ₹10,000, ₹110 to ₹15,000, ₹130 to ₹25,000, ₹150 to ₹40,000, ₹200 above. Telangana — nil to ₹15,000, ₹150 to ₹20,000, ₹200 above (₹2,500/year with a ₹300 month). Delhi — no professional tax.</li>
            <li>Overtime: Factories Act, 1948 s.59 — work beyond 9 hours/day or 48 hours/week is paid at TWICE (2×) the ordinary rate; ordinary rate = (basic + DA + regular allowances) ÷ 26 days ÷ 8 hours; cap 50 h/quarter, 60 h/week incl. overtime. Shops &amp; Establishments Acts govern shops/offices/services (usually also 2×); IT/ITeS is often policy-based 1.5×–2×. The multiplier is a user input (default 2×). Overtime is ordinary taxable income and is generally NOT part of PF wages.</li>
            <li>Tax Year 2026-27 (1 Apr 2026 – 31 Mar 2027, Income-tax Act, 2025): s.202 (new regime) / s.156 (§87A) keep the SAME slabs, rebate, surcharge and cess — noted, not a separate mode. From FY 2026-27, Bengaluru, Hyderabad, Pune and Ahmedabad join the 50% HRA metro list (Rule 279, Income-tax Rules 2026) — this engine uses the FY 2025-26 four-city list and warns about the expansion.</li>
          </ul>
          <h3 className="mt-6 font-bold">Known limitations — read before relying on a result</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li><strong>The standard deduction figures (₹75,000 / ₹50,000) were NOT read on an incometax.gov.in page in this build</strong> — they are corroborated by the Finance Act 2025 as reproduced by five independent sources (Quicko, AAPTaxLaw, Bajaj Finserv, TaxGuru, the ITD §87A FAQ) and are flagged in the engine file. Re-read them on the ITD site before a future audit. The slabs, surcharge table, §87A limits, cess and surcharge marginal relief WERE read directly on the ITD AY 2026-27 rates page.</li>
            <li><strong>esic.gov.in itself was NOT fetched directly in this build</strong> — the ESI rates and ceiling rest on ESIC pages as quoted by four corroborating sources (Knighthood, Zimyo, Mercans, AAPTaxLaw). Re-read esic.gov.in before a future audit.</li>
            <li><strong>Tamil Nadu professional tax is NOT offered</strong> — half-yearly, levied by local bodies, and the published bands conflict (₹135/₹315/₹690 vs the Greater Chennai Corporation&apos;s revised ₹180/₹425/₹930 from H2 2024-25). Use the custom-PT input for Tamil Nadu. The other 21 PT-levying states/UTs are also not offered — their slabs were not verified; never apply one state&apos;s PT to another state.</li>
            <li><strong>The EPF September 2026 split month is NOT blended</strong> — one ceiling applies for the whole year (₹25,000 default, ₹15,000 selectable). A September 2026 payslip needs the two-part calculation (16 days at ₹15,000, 14 days at ₹25,000).</li>
            <li><strong>Old-regime deductions beyond §80C and the HRA exemption are a single user input</strong> — §80D (₹25,000/₹50,000), §24(b) home-loan interest (₹2,00,000 self-occupied), §80CCD(1B) NPS (₹50,000) and the rest are NOT itemised. Employer NPS §80CCD(2) (14% of salary, new regime), gratuity, leave encashment and superannuation are not modelled. Employees whose average daily wage is ≤ ₹176 are exempt from the employee ESI share (employer still pays) — not modelled.</li>
            <li><strong>Basic + DA defaults to 40% of the monthly gross</strong> when not entered (a common CTC structure) — EPF and the HRA exemption are both computed on it, so enter your actual basic + DA from your payslip for a real result. The engine warns about the default.</li>
            <li>Non-residents get no §87A rebate. The old-regime senior (60–79) and super-senior (80+) slabs are applied as printed on the ITD rates page — confirm the residency treatment of the 80+ band with your adviser, as it is a resident-only benefit in the Act. Capital gains and other special-rate income are out of scope — the §87A rebate does not cover them; this calculator is salary income only.</li>
            <li>Results are estimates, not tax advice. Your employer&apos;s payroll system, CTC structure, pension plan and benefits can change the result.</li>
          </ul>
        </section>

        <section className="mt-6 rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)] md:p-8">
          <h2 className="text-xl font-bold">Japan — calendar 2026 (Reiwa 8)</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Dataset <strong>{JP_2026_DATASET_VERSION}</strong> · Rules verified <strong>{JP_2026_VERIFIED_AT}</strong> against the official sources below.
            The calculation runs in five separate steps — gross + bonus + overtime, social insurance, national income tax, resident tax — and then shows the take-home pay (tedori). The monthly tax figure is the annual liability ÷ 12 — an estimate of the average monthly deduction; the employer withholds by the NTA withholding tables and settles the difference at the December year-end adjustment (nenmatsu chōsei), and the final liability is settled then or when you file your return. Amounts are shown in whole yen (¥3,932,376 — yen has no cents).
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-6">
            {JP_2026_SOURCES.map((s) => (
              <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="text-[var(--green-deep)] underline underline-offset-2">{s.label} ↗</a></li>
            ))}
          </ul>
          <h3 className="mt-6 font-bold">Key figures (calendar 2026)</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li>National income tax (shotokuzei, NTA No.2260 — read directly on the NTA page in this build): 5% to ¥1,949,000, 10% to ¥3,299,000 (−¥97,500), 20% to ¥6,949,000 (−¥427,500), 23% to ¥8,999,000 (−¥636,000), 33% to ¥17,999,000 (−¥1,536,000), 40% to ¥39,999,000 (−¥2,796,000), 45% above (−¥4,796,000). Taxable income is rounded DOWN to the nearest ¥1,000. Reconstruction surtax: +2.1% of the base income tax through 2037 (from 2027: defence special income tax 1% + reconstruction 1.1% = the same 2.1% combined). Non-residents: flat 20.42% withholding on salary (NTA No.12006) — no deductions, no resident tax.</li>
            <li>Employment income deduction (kyūyo shotoku kōjo, 2026–27): salary ≤ ¥2,200,000 → ¥740,000; ¥2,200,001–3,600,000 → 30% + ¥80,000; 3,600,001–6,600,000 → 20% + ¥440,000; 6,600,001–8,500,000 → 10% + ¥1,100,000; above ¥8,500,000 → ¥1,950,000 (cap). The minimum rose from ¥650,000 (2025) to ¥740,000 for 2026–27 only (time-limited measure); it returns to ¥690,000 from 2028 as the law stands. The NTA No.1410 page itself did not load in this build — the table is verified against NTA&apos;s own withholding-tax amendment outline as reproduced by Yayoi and the Shinano Town notice (see the engine file).</li>
            <li>Basic deduction (kiso kōjo, 2026–27): total income ≤ ¥4,890,000 → ¥1,040,000; ≤ ¥6,550,000 → ¥670,000; ≤ ¥23,500,000 → ¥620,000; then phases down to ¥0 above ¥25,000,000. The ¥1,040,000 / ¥670,000 figures are the statutory base (¥620,000) plus a resident-only special add-on (¥420,000 / ¥50,000) for 2026–27 only. In force 1 Dec 2026, applies to the whole of 2026 income; Jan–Nov withholding used the old figures and the difference is settled at the December year-end adjustment. Salary-only no-tax threshold 2026: ¥740,000 + ¥1,040,000 = ¥1,780,000 (before the social-insurance deduction). The NTA No.1199 page itself did not load in this build — the table is verified against NTA&apos;s amendment outline as reproduced by jibunshinkoku and the Kyodo PR Wire / Shiojuku piece citing NTA (see the engine file).</li>
            <li>Resident tax (jūminzei): flat 10% (prefectural 4% + municipal 6%) on the PRIOR year&apos;s taxable base + per-capita levy ≈ ¥5,000/year (incl. ¥1,000 forest environment tax). Own basic deduction ¥430,000 (total income ≤ ¥24,000,000). Adjustment deduction (chōsei kōjo): 5% of the FIXED statutory ¥50,000 basic-deduction difference — NOT the actual 2026 difference of ¥610,000 (¥1,040,000 − ¥430,000) — floored at ¥2,500, so a single person with no dependents gets ¥2,500 at almost any salary. Payable June (following year) – May, withheld monthly. A first-year employee pays ¥0 in year 1.</li>
            <li>Social insurance (shakai hoken), employee share, FY2026 — Kyōkai Kenpo, Tokyo: health 4.925% (total 9.85% from Mar 2026), child &amp; childcare support levy 0.115% (total 0.23% from Apr 2026), pension 9.15% (total 18.3%, fixed since Sep 2017), employment insurance 0.5% (total 1.35% from 1 Apr 2026, general business) — 14.69% of pay under 40; +0.81% care insurance (total 1.62%) at ages 40–64 = 15.50%. Employer pays roughly the same again on top of pay, plus a 0.36% child-rearing contribution. Caps: pension SMR ¥650,000/month, health SMR ¥1,390,000/month, bonus health ¥5,730,000/year cumulative, bonus pension ¥1,500,000 per payment.</li>
            <li>Overtime (Labour Standards Act): OT +25% (125%); OT beyond 60 h/month +50% (150%); statutory rest-day work +35% (135%); night work 22:00–05:00 +25% (stacks — OT at night is 150%). OT beyond statutory hours / on rest days requires a written Article 36 (36-kyōtei) agreement; caps 45 h/month, 360 h/year (special clause 720 h/year, OT + rest-day work under 100 h in any single month, average ≤80 h/month over any 2–6 month span).</li>
            <li>2027: defence special income tax 1% + reconstruction surtax 1.1% = the same 2.1% combined, so 2026 is unaffected — noted, not a separate mode. From 2028 the basic deduction falls back to ¥620,000 and the employment deduction minimum to ¥690,000 as the law stands — no 2028 mode.</li>
          </ul>
          <h3 className="mt-6 font-bold">Known limitations — read before relying on a result</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li><strong>The NTA Tax Answer No.1410 (employment income deduction) and No.1199 (basic deduction) pages themselves did NOT load in this build</strong> — the tables are verified against NTA&apos;s own amendment outline as reproduced by the sources above, and are flagged in the engine file. The NTA No.2260 rates page WAS read directly, and the non-resident 20.42% rate was read directly on NTA No.12006 in the research pass. Re-read the two NTA pages directly before a future audit.</li>
            <li><strong>Social insurance is approximated on ACTUAL pay, not on the standard monthly remuneration (SMR) grades</strong> — the grade table is not implemented. A payslip&apos;s premiums are computed on the SMR grade, so small differences (up to a few thousand yen a year) are expected; check your payslip&apos;s 標準報酬月額 for the exact figure.</li>
            <li><strong>Employment insurance uses 0.5% flat for calendar 2026</strong> — Jan–Mar 2026 was 0.55% (blended 0.5125%). The difference is at most ¥625 on a ¥5,000,000 salary.</li>
            <li><strong>Only FIVE prefectures have verified Kyōkai Kenpo health rates</strong> (Tokyo 9.85%, Osaka 10.13%, Hokkaidō 10.28%, Niigata 9.21%, Saga 10.55%). Every other prefecture uses the custom-rate input — never apply one prefecture&apos;s rate to another. Health insurance unions (kenpo kumiai) and mutual aid associations (kyōsai kumiai) set their own rates — not modelled; the engine is Kyōkai Kenpo only.</li>
            <li><strong>Single, no dependents, salary income only.</strong> Spouse deduction, dependent deductions (general / specific / elderly), single-parent deduction, disability deduction, life/medical insurance deductions, housing-loan deduction, furusato nōzei and iDeCo are NOT modelled — a married employee or a parent will owe less tax than this calculator shows. The income amount adjustment deduction (up to ¥150,000 for salary over ¥8,500,000 with a dependent under 23 or a special disabled dependent) is also not modelled.</li>
            <li><strong>Monthly withholding is NOT modelled</strong> — national tax is shown as the annual liability, settled at the December year-end adjustment (nenmatsu chōsei). Jan–Nov 2026 withholding used the OLD basic deduction (¥580,000) and employment deduction minimum (¥650,000); the difference comes back in December. Bonus withholding (table method) is not modelled either.</li>
            <li><strong>Resident tax is computed on THIS year&apos;s income as if it were last year&apos;s</strong> — the actual bill next June–May is on last year&apos;s income. The per-capita levy is the ¥5,000 standard but varies slightly by municipality. A payment made 4+ times a year is not a bonus for social-insurance purposes — not modelled.</li>
            <li>Employees aged 70+ do not pay employees&apos; pension (outside the scheme) and employees 65+ do not pay care insurance from salary (Category 1, paid separately) — the engine charges pension only under 70 and care only at 40–64, and warns at those ages. Non-residents covered by a social-security totalization agreement may be exempt from Japanese social insurance — not modelled.</li>
            <li>Results are estimates, not tax advice. Your employer&apos;s payroll system, health insurance union, pension plan and benefits can change the result.</li>
          </ul>
        </section>

        <section className="mt-6 rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)] md:p-8">
          <h2 className="text-xl font-bold">Brazil — calendar 2026 (CLT employee)</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Dataset <strong>{BR_2026_DATASET_VERSION}</strong> · Rules verified <strong>{BR_2026_VERIFIED_AT}</strong> against the official sources below.
            The calculation runs in seven separate steps — monthly gross + overtime, INSS, IRRF, the Lei 15.270/2025 reduction, FGTS (employer-only, display-only), the 13th salary and the vacation month — and then shows the take-home pay (salário líquido). The annual view is 11 monthly nets + the vacation-month net + the 13th net; a &quot;12 × monthly&quot; annual figure understates CLT pay and is never presented as the annual figure.
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-6">
            {BR_2026_SOURCES.map((s) => (
              <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="text-[var(--green-deep)] underline underline-offset-2">{s.label} ↗</a></li>
            ))}
          </ul>
          <h3 className="mt-6 font-bold">Key figures (calendar 2026)</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li>INSS (Portaria Interministerial MPS/MF nº 13/2026, read directly on the INSS table page): progressive by bracket — 7.5% to R$ 1,621.00, 9% to R$ 2,902.84, 12% to R$ 4,354.27, 14% to the R$ 8,475.55 ceiling (max R$ 988.09/month). Each rate applies only to the slice in that band; the slices are summed unrounded and rounded once (rounding each slice first gives R$ 988.10 at the ceiling, but the official maximum is R$ 988.09 — the official &quot;parcela a deduzir&quot; shortcut cross-checks it exactly). The 13th salary&apos;s INSS is calculated separately on the 13th, not added to December&apos;s salary.</li>
            <li>IRRF (Receita Federal, &quot;Tributação de 2026&quot;): base = gross − the larger of the legal deductions (INSS + R$ 189.59 per dependant + court-ordered alimony) or the simplified discount of R$ 607.20 — never both. Tax = base × rate − parcela a deduzir: exempt to R$ 2,428.80, 7.5% to R$ 2,826.65 (R$ 182.16), 15% to R$ 3,751.05 (R$ 394.16), 22.5% to R$ 4,664.68 (R$ 675.49), 27.5% above (R$ 908.73).</li>
            <li>Lei 15.270/2025 reduction — computed on the GROSS SALARY, verified in this build on Receita Federal&apos;s own published examples (&quot;Exemplos de Aplicação da Lei 15.270/2025&quot;, read directly 2026-12-10): Example 4 applies 978,62 − 0,133145 × the R$ 6,000 salary (not the R$ 5,350.40 base) and Example 5 states the table uses the salary value, &quot;e não o da base de cálculo&quot;. Tax is zeroed to a gross of R$ 5,000/month; the reduction then falls linearly — R$ 978,62 − 0,133145 × gross — to zero at R$ 7,350. Using the base instead would overstate the reduction by R$ 119,93 on a R$ 6,000 salary. Note: Receita&apos;s Example 4 uses an INSS figure (R$ 649,60) that reproduces the 2025 INSS table, not the 2026 one — the engine uses the 2026 table (R$ 641,51 on R$ 6,000); the reduction amount is identical either way.</li>
            <li>FGTS: 8% of gross, deposited by the EMPLOYER in the worker&apos;s linked account (Lei nº 8.036/1990, art. 15) — display-only, never deducted from net pay.</li>
            <li>13th salary (décimo terceiro): 1/12 of the December remuneration per month worked (a month counts if ≥15 days worked); 1st instalment 50% of the gross with no deductions (by 30 Nov), 2nd instalment the remainder less INSS + IRRF calculated separately on the full 13th (by 20 Dec — in 2026 the 20th is a Sunday, so Fri 18 Dec). Vacation (férias): 30 days after 12 months, salary + the 1/3 bonus (Constitution art. 7º, XVII), taxed in its own month.</li>
            <li>Overtime (CLT): +50% minimum (Constitution art. 7º, XVI; CLT art. 59, §1º); Sundays/holidays without time off in lieu double (Lei 605/1949 art. 9º; TST Súmula 146); night work (22:00–05:00) +20% (CLT art. 73), stacking so night overtime is ×1.7; collective agreements may set higher percentages. Hourly rate = monthly salary ÷ divisor; DSR reflex (habitual OT ÷ working days × Sundays/holidays) is an estimate. Cap: max 2 extra hours/day (CLT art. 59).</li>
            <li>EC 141/2026 (confirmed on an official Planalto page in this build, Decreto 13.173/2026): the maximum week falls from 44 to 42 hours from 16 December 2026 (divisor 210) and to 40 hours from 16 December 2027 (divisor 200), with no salary reduction. The engine is date-aware — divisor 220 for January–November 2026, 210 for December 2026 — and warns that December is transitional (the 42 h rule applies only from 16 Dec).</li>
            <li>Minimum wage R$ 1,621.00/month (Decreto nº 12.797/2025). Annual view: 11 monthly nets + vacation-month net + 13th net.</li>
          </ul>
          <h3 className="mt-6 font-bold">Known limitations — read before relying on a result</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li><strong>The high-income surcharge is NOT modelled</strong> — Lei 15.270/2025 also creates a progressive minimum tax of up to 10% on ANNUAL income above R$ 600,000 (reaching 10% at R$ 1.2m), settled on the annual return. The engine warns above R$ 600,000/year; your annual tax will be higher than shown.</li>
            <li><strong>Habitual overtime is averaged into the 13th salary and the vacation pay (média de horas extras) in real payroll</strong> — this engine computes the 13th and the vacation month on the base salary only. A worker with habitual overtime will receive more 13th/vacation pay than shown.</li>
            <li><strong>The night hour counts as 52 min 30 s (CLT art. 73)</strong> — the engine charges +20% on the hour worked, it does not convert night hours to 52.5-minute hours. The STF liminar&apos;s transition rule (5 days × 8 h 24 min, the extra 24 min/day not overtime until 15 Dec 2027) is not modelled, and the Plenary had not confirmed the liminar when this was written.</li>
            <li><strong>No state-level differences are modelled</strong> — some states have higher regional floors (pisos regionais); the engine checks only the national R$ 1,621 floor and takes an optional user-entered regional floor as a warning. Never apply one state&apos;s floor to another.</li>
            <li><strong>The CLT text on Planalto was not opened in this build</strong> — the overtime rules rest on four agreeing secondary legal summaries; verify CLT arts. 59/64/73 on Planalto before a future audit. The FGTS rate rests on Lei nº 8.036/1990 as quoted by summaries (the law text itself was not opened in this build).</li>
            <li>Multiple jobs (salaries summed for INSS banding, capped at the ceiling), the over-65 pension exempt slice (R$ 1,903.98/month) and contribuinte individual / facultativo / MEI are not modelled — this engine is a single-employer CLT employee on salary income only. Vale-transporte, meal vouchers and health plans are contract-specific — only via the optional post-tax &quot;other deductions&quot; figure. The 40 h week / divisor 200 step (16 Dec 2027) is not a mode — this engine is calendar 2026 only.</li>
            <li>Results are estimates, not tax or legal advice. Your employer&apos;s payroll system, collective agreement and benefits can change the result.</li>
          </ul>
        </section>

        <section className="mt-6 rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)] md:p-8">
          <h2 className="text-xl font-bold">Mexico — calendar 2026 (asalariado, régimen general)</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Dataset <strong>{MX_2026_DATASET_VERSION}</strong> · Rules verified <strong>{MX_2026_VERIFIED_AT}</strong> against the official sources below.
            The calculation runs in seven separate steps — monthly gross + overtime, ISR withholding from the pay-period tariff, the subsidio para el empleo, IMSS, the minimum-wage exemption, the aguinaldo and the annual view — and then shows the take-home pay (sueldo neto). The annual view is 12 monthly nets + the aguinaldo net; a &quot;12 × monthly&quot; annual figure understates Mexican pay and is never presented as the annual figure.
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-6">
            {MX_2026_SOURCES.map((s) => (
              <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="text-[var(--green-deep)] underline underline-offset-2">{s.label} ↗</a></li>
            ))}
          </ul>
          <h3 className="mt-6 font-bold">Key figures (calendar 2026)</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li>ISR withholding (LISR art. 96; Anexo 8 of the RMF 2026, read directly from the DOF PDF on sat.gob.mx in this build): one tariff per pay period — monthly (B-V), quincenal 15-day (B-IV), weekly 7-day (B-II) — tax = cuota fija + rate × (income − límite inferior), rates 1.92% to 35%. The tables are transcribed row-for-row from the PDF itself and are NOT exact multiples of each other: the quincenal first row ends at $416.70, not at half the monthly $844.59 ($422.30). A quincenal net is therefore not half the monthly net. The annual table (C-II, arts. 97/152) is used for the annual view and the aguinaldo&apos;s taxable excess.</li>
            <li>Subsidio para el empleo (Decreto DOF 31/12/2025): $535.65/month from February to December (15.02% of the monthly UMA), $536.21 in January (15.59% of the UMA 2025) — subtracted from the ISR only when the month&apos;s ISR-base income is $11,492.66 or less. It is a CLIFF: $1 over the limit loses the whole amount; it is never tapered, never paid in cash, and any part above the ISR is lost. For periods shorter than a month the monthly amount is divided by 30.4 and multiplied by the days of the period (quincenal $264.30, weekly $123.34). In the ajuste anual (LISR art. 97) the subsidio amounts that corresponded in the year are credited against the annual ISR (decree art. décimo) — the subsidio is not clawed back at year-end.</li>
            <li>IMSS (LSS arts. 25, 106, 107, 147, 168): employee 2.375% of the monthly SBC (0.25% prestaciones en dinero + 0.375% gastos médicos de pensionados + 0.625% invalidez y vida + 1.125% cesantía y vejez) + 0.40% of the SBC above 3 UMA. SBC (LSS art. 27) = daily salary × the integration factor (1 + aguinaldo days/365 + prima vacacional × vacation days/365), computed from the inputs and rounded to four decimals — 1.0493 at the minimum legal benefits (15 days aguinaldo, 12 vacation days, 25% prima) — capped at 25 UMA ($2,932.75/day in 2026, LSS art. 28). Day-count convention: daily salary = monthly salary ÷ 30; monthly SBC = SBC daily × 30.4. The employer&apos;s IMSS (cuota fija 20.40% × 1 UMA + EyM excedente 1.10% + prestaciones 0.70% + gastos médicos 1.05% + invalidez y vida 1.75% + guarderías 1.00% + retiro 2.00% + cesantía 3.150%–7.513% by band + riesgos + Infonavit 5.00%) is an info line only — never deducted.</li>
            <li>Minimum wage 2026 (CONASAMI, DOF 09/12/2025, read directly in this build): general zone $315.04/day ($9,582.47/month), ZLFN $440.87/day ($13,409.80/month). A worker whose ONLY income in the month is exactly the minimum wage pays no ISR (LISR art. 96) and no employee IMSS — the employer covers the IMSS share (LSS art. 36). Any overtime or other extra income breaks the exemption. No tax payable is determined for a minimum-wage-only worker in the ajuste anual (LISR art. 96).</li>
            <li>UMA 2026 (INEGI comunicado 1/26, read directly in this build): daily $117.31, monthly $3,566.22, annual $42,794.64, in force 1 February 2026 – 31 January 2027. January 2026 still uses the UMA 2025: daily $113.14, monthly $3,439.46. The engine is month-aware: January uses the 2025 UMA for the subsidio amount and the IMSS 3-UMA / 25-UMA thresholds.</li>
            <li>Overtime (LFT arts. 66/68, as reformed 1 May 2026 — decree read directly on dof.gob.mx in this build): the ordinary week is 48 hours in 2026; the first 9 overtime hours a week are paid DOUBLE (×2), the next 4 hours TRIPLE (×3), and 13 hours a week is a hard stop — hours beyond it are not priced and are warned. Sunday work earns the prima dominical (+25%, art. 71); work on a rest day or mandatory holiday earns double pay in addition to the rest-day salary (arts. 73, 75). Hourly rate = daily salary ÷ 8. The old &quot;3 hours a day, 3 times a week&quot; rule ended 30 April 2026.</li>
            <li>Aguinaldo (LFT art. 87): minimum 15 days of salary per year, paid before 20 December, proportional to months worked. Exempt from ISR up to 30 UMA — $3,519.30 in 2026 (LISR art. 93 fracc. XIV, read as UMA by the 2016 desindexación reform); the taxable excess is taxed in the annual view at the art. 152 table — the monthly withholding never includes it. No separate IMSS on the aguinaldo — it is already integrated into the SBC through the factor. The optional RLISR art. 174 rate procedure is not modelled.</li>
            <li>Annual view: 12 monthly nets + the aguinaldo net. The annual ISR (art. 152) less the subsidio credit (the sum of the monthly amounts that corresponded) less the 12 months of withholding = the refund/payable on the annual return (filed in 2027). The monthly and annual tables differ by a few pesos, so a small refund or payable is normal — it is table drift, not a mistake.</li>
          </ul>
          <h3 className="mt-6 font-bold">Known limitations — read before relying on a result</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li><strong>The subsidio&apos;s DOF decree text (31/12/2025) was not opened in this build</strong> — the $535.65 / $536.21 amounts and the $11,492.66 limit rest on four agreeing sources quoting it (SiempreAlDía, Crol, Jurify, SueldoClaro). The aguinaldo exemption&apos;s literal text says &quot;salario mínimo … 30 días&quot;, read as UMA by the 2016 desindexación reform — the standard payroll treatment, but PRODECON&apos;s criterio 8/2024 argues the PTU exemption (same fraction) is measured in salario mínimo, not UMA.</li>
            <li><strong>The IMSS per-ramo rates rest on the LSS articles as cited by five agreeing secondary sources</strong> — no standalone IMSS table page was found on imss.gob.mx in this build. Check the IMSS lines against your nómina; if your employer reports a different SBC, use the SBC override. The employer cesantía band is derived from the SBC in UMA — an approximation of the &quot;1.01 SM a 1.50 UMA&quot; wording in the 2020 reform&apos;s transitorio segundo.</li>
            <li><strong>Catorcenal (14-day) pay is not offered</strong> — no Anexo 8 14-day table exists. The decenal (10-day) table (B-III) exists in the Anexo 8 but maps to no pay frequency in this calculator.</li>
            <li><strong>The minimum-wage ajuste anual is a live debate among specialists</strong> — the engine follows the position that no tax payable is determined for a minimum-wage-only worker (LISR art. 96), with wage-protection rules prohibiting any withholding of a resulting tax. Fiscalia notes the law does not expressly exclude the calculation, and the authority has not given a definitive pronouncement. If your employer performs an ajuste anual on a minimum-wage salary, show them this note.</li>
            <li>Infonavit credit, Fonacot, alimony deductions, variable SBC (variable perceptions averaged over the previous two months) and PTU (profit sharing — exempt up to 15 days) are not modelled. RESICO (1%–2.5% own rates) and personas morales (30% flat) are out of scope — this engine is asalariados, régimen general only. Multiple jobs are not combined (each employer&apos;s withholding is computed separately in real payroll). The staged schedule (2027: 46 h week; 2028: 44 h; 2029: 42 h; 2030: 40 h — and the double-pay cap rising 9 → 10 → 11 → 12 h) is not a mode — this engine is calendar 2026 only.</li>
            <li>Results are estimates, not tax or legal advice. Your employer&apos;s payroll system, collective agreement and benefits can change the result.</li>
          </ul>
        </section>

        <section className="mt-6 rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)] md:p-8">
          <h2 className="text-xl font-bold">Country coverage</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">One shared engine contract, one adapter per country. A country is only listed as implemented when its rules are verified, its engine is built, and its tests pass against official worked examples.</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead><tr className="border-b border-[var(--line)] text-xs uppercase tracking-wider text-[var(--muted)]">
                <th scope="col" className="py-3 pr-4 font-semibold">Country</th>
                <th scope="col" className="py-3 pr-4 font-semibold">Currency</th>
                <th scope="col" className="py-3 pr-4 font-semibold">Tax year</th>
                <th scope="col" className="py-3 font-semibold">Status</th>
              </tr></thead>
              <tbody>
                {COUNTRY_REGISTRY.map((c) => (
                  <tr key={c.code} className="border-b border-[var(--line)] last:border-0">
                    <td className="py-3 pr-4 font-semibold">{c.name} ({c.code})</td>
                    <td className="py-3 pr-4">{c.currency}</td>
                    <td className="py-3 pr-4">{c.taxYearLabel}</td>
                    <td className="py-3">{c.status === "implemented" ? "Implemented — tested" : "Research complete — engine pending"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm leading-6 text-[var(--muted)]">Each country is implemented as a separate adapter — no country&apos;s rules are ever applied to another country. Canada is implemented as federal + Ontario only — Quebec is unsupported and other provinces are pending. The United Kingdom is implemented for 2026/27, Ireland for calendar 2026, Australia for financial year 2025–26, Singapore for Year of Assessment 2026, Germany for calendar 2026, France for calendar 2026, the Netherlands for calendar 2026, Italy for calendar 2026, Spain for calendar 2026, India for FY 2025–26 (AY 2026–27), Japan for calendar 2026, Brazil for calendar 2026 and Mexico for calendar 2026. Research files for every country are in the project&apos;s research folder (official sources, verified 2026-12-10).</p>
        </section>

        <section className="mt-6 rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)] md:p-8">
          <h2 className="text-xl font-bold">Changelog</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li><strong>2026-12-10 — us-2026.1:</strong> first US federal engine. Pub. 15-T withholding, 2026 brackets, standard deductions, FICA to the $184,500 wage base, Additional Medicare, FLSA overtime, qualified-overtime deduction (annual-return only), bonus flat/aggregate withholding. Tested against four IRS worked examples (see tests/us-2026.test.ts).</li>
            <li><strong>2026-12-10 — ca-2026.1:</strong> first Canada engine. CRA T4127 withholding (R × A − K, credits at 14%), 2026 federal brackets (lowest rate 14%), BPA $16,452, CPP/CPP2/EI to their 2026 caps, Ontario brackets + surtax + health premium + tax reduction, Ontario overtime 1.5× over 44 hours. Tested against two CRA worked examples (see tests/ca-2026.test.ts). Quebec unsupported; other provinces pending; BPA phase-out interpolation flagged approximate.</li>
            <li><strong>2026-12-10 — gb-2026.1:</strong> first UK engine. PAYE 2026/27: cumulative Income Tax through the rUK (20% / 40% / 45%) and Scottish (19% / 20% / 21% / 42% / 45% / 48%) bands, Personal Allowance £12,570 with the £100,000 taper, Class 1 NI per pay period (8% / 2%, PT £1,048/month, UEL £4,189/month), student loan thresholds verified directly on GOV.UK (Plan 1 £26,900 · Plan 2 £29,385 · Plan 4 £33,795 · Plan 5 £25,000 · Postgraduate £21,000), optional workplace pension (% of qualifying earnings, three arrangements), contractual overtime (no statutory 1.5×). Tested against two GOV.UK worked examples (see tests/gb-2026.test.ts).</li>
            <li><strong>2026-12-10 — ie-2026.1:</strong> first Ireland engine. PAYE calendar 2026: Income Tax 20% to the SRCOP (single €44,000 · single parent €48,000 · married one income €53,000 · two incomes €53,000 + up to €35,000) and 40% above, less Personal and Employee Tax Credits; USC 0.5% / 2% / 3% / 8% with the €13,000 exemption; PRSI Class A per pay period with the mid-year step (4.2% Jan–Sep, 4.35% Oct–Dec, blended 4.2375%), €352/week nil threshold; optional MyFutureFund (employee 1.5% from net pay, no tax relief); contractual overtime and Sunday premium as user inputs. Tested against two Revenue worked examples (see tests/ie-2026.test.ts). USC reduced rates and the PRSI tapered credit are not modelled — see the Ireland limitations above.</li>
            <li><strong>2026-12-10 — au-2026.1:</strong> first Australia engine. Annual liability for financial year 2025–26: resident rates nil to $18,200, 16% / 30% / 37% / 45%; foreign residents 30% from the first dollar; LITO $700 tapering to $0 at $66,667; Medicare levy 2% with shade-in (single $28,011 / $35,013); HELP/HECS on the NEW marginal system (nil to $67,000, then 15% of income above it); Super Guarantee 12% display-only. Per-pay figures are annual-liability estimates, not PAYG withholding. Tested against two ATO worked examples (see tests/au-2026.test.ts). Medicare Levy Surcharge, SAPTO income-tax offset, working-holiday rates and a 2026–27 mode are not modelled — see the Australia limitations above.</li>
            <li><strong>2026-12-10 — sg-2026.1:</strong> first Singapore engine. Year of Assessment 2026 (income year 2025): resident progressive rates on chargeable income (0% to $20,000 … 19.5% to $280,000, 20% to $320,000 … 24% above $1,000,000); personal reliefs capped at $80,000 (Earned Income Relief $1,000 / $6,000 / $8,000 + CPF Relief + other reliefs); CPF 2026 rates with the $8,000/month Ordinary Wage ceiling and $102,000 annual salary ceiling; non-residents 15% flat or resident rates, whichever is higher, director&apos;s fees 24% flat. NO monthly withholding — the calculator shows &ldquo;in bank each month&rdquo; and &ldquo;set aside for tax&rdquo; separately. Tested against two IRAS worked examples plus four IRAS sample calculations (see tests/sg-2026.test.ts). SDL, CPF phased rates at $750/month or less, PR graduated rates over 55, platform workers, the non-resident 60-day exemption and a 2027 mode are not modelled — see the Singapore limitations above.</li>
            <li><strong>2026-12-10 — de-2026.1:</strong> first Germany engine. Calendar 2026, machine PAP (Anlage 1): Lohnsteuer by Steuerklasse (I/II/IV Grundtarif, III Splittingtarif, V without Grundfreibetrag; VI not implemented), Grundfreibetrag €12,348, Vorsorgepauschale with the reduced KV rate 7.0% (rounded up to whole euros), Soli 5.5% above the €20,350 / €40,700 Freigrenze with the 11.9% Gleitzone, optional church tax 8% / 9% on the fictitious (Kinderfreibetrag-adjusted) Lohnsteuer, employee social insurance RV 9.3% / AV 1.3% to €101,400 and KV 7.3% + ½ Zusatzbeitrag / PV 1.8–2.4% to €69,750. Minijobs throw; Midijobs modelled with factor F 2026 = 0.6619 (§20 Abs. 2a SGB IV). Tested against two BMF worked examples plus two cross-check points (see tests/de-2026.test.ts). The BMF online calculator was not run directly, church-tax Kappung and PKV are not modelled — see the Germany limitations above.</li>
            <li><strong>2026-12-10 — fr-2026.1:</strong> first France engine. Calendar 2026 (barème 2026 on revenus 2025, loi 2026-103): barème per part 0% / 11% / 30% / 41% / 45% (€11,600 / €29,579 / €84,577 / €181,917), quotient familial with the plafonnement (€1,807 per demi-part, €4,262 for a single parent&apos;s first child — both re-verified against the CGI art. 197 text and official economie.gouv.fr / service-public.gouv.fr pages in this build) and the décote (€897 / €1,483, 45.25%, thresholds €1,982 / €3,277); 10% abattement (min €509, max €14,555); employee contributions vieillesse 6.90% + 0.40%, Agirc-Arrco + CEG + CET, APEC 0.024% for cadres, CSG 9.2% + CRDS 0.5% on 98.25% of the brut; PAS personnalisé (≈ IR ÷ 12) vs taux neutre (métropole grid from 1 May 2026); date-aware SMIC (three steps in 2026); banded overtime (+25% 36–43 h, +50% from 44 h) with the €7,500 IR exemption. Tested against the two research worked examples plus CGI art. 197 cross-checks (see tests/fr-2026.test.ts). The research brief&apos;s barème transcription error (€84,571 / €180,147) was caught and corrected to €84,577 / €181,917. Alsace-Moselle surcharge, overtime contribution reduction (L241-17) and CDHR are not modelled — see the France limitations above.</li>
            <li><strong>2026-12-10 — nl-2026.1:</strong> first Netherlands engine. Calendar 2026: Box 1 (35.75% to €38,883, 37.56% to €78,426, 49.50% above; bracket 1 is income tax 8.10% + national insurance 27.65%), algemene heffingskorting (max €3,115, phase-out 6.398%) and arbeidskorting (max €5,685 at €45,592, phase-out 6.510%) — the marginal rate at €60,000 comes out at 50.47%, not 37.56%; vakantiegeld incl./excl. toggle (8% statutory minimum, WML art. 15); optional 30% ruling gated on the €48,013 / €36,497 thresholds with the €78,600 WNT cap; pension as an input only; AOW-age bracket 1 (17.85%, born ≤1945 to €41,123); employer Zvw 6.10% as an info line. No Zvw 4.85% or WW/WIA employee deduction — by design. Tested against the two research worked examples plus the vakantiegeld toggle, credit phase-outs, AOW ages, pension, 30% ruling and overtime (see tests/nl-2026.test.ts). Belastingdienst Table 1 and Table 2a/2b were re-read directly in this build. The exact Rijksoverheid vakantiegeld/overtime pages and the AOW transition-year month table were not directly verified — see the Netherlands limitations above.</li>
            <li><strong>2026-12-10 — it-2026.1:</strong> first Italy engine. Calendar 2026: IRPEF 23% / 33% / 43% (L. 199/2025), detrazione per lavoro dipendente (art. 13 TUIR — the €690/€1,380 minimum attaches only to the ≤ €15,000 band, verified against the TUIR text; it does not floor the tapering bands), cuneo fiscale (somma esente on the RAL + ulteriore detrazione), trattamento integrativo (not a flat €100/month), INPS 9.19% + 1% IVS above €56,224 with the €122,295 massimale, regional surcharge (Lombardia, Lazio with the €28,000 cliff, Emilia-Romagna, Campania, Puglia, Toscana, four flat-1.23% regions) and Milano comunale 0.8% with the €23,000 exemption — both surtaxes withheld the following year, never presented as current-month deductions. 13th month in the RAL, 14th month optional (CCNL-only), TFR accrued 6.91% display-only. Tested against the two research worked examples plus the cuneo, trattamento integrativo, Lazio cliff, Milano exemption cliff, INPS caps and mensilità (see tests/it-2026.test.ts). The research file&apos;s IT-2 detrazione intermediate was off by €0.02 (formula-faithful netto €23,425.52 vs printed €23,425.54; independent cross-check €23,425.49). Lazio and Milano were re-verified on the MEF and Comune di Milano pages in this build; the Agenzia IRPEF page itself was not directly fetched, the employer INPS rate and the OT substitute-tax scope are unverified, and spouse detrazioni are not modelled — see the Italy limitations above.</li>
            <li><strong>2026-12-10 — es-2026.1:</strong> first Spain engine. Calendar 2026: IRPF state scale 9.5% / 12% / 15% / 18.5% / 22.5% / 24.5% (Ley 35/2006 art. 63) plus five verified autonomous scales — Andalucía 9.5–22.5%, Cataluña 9.5–25.5% (8 tramos), Galicia 9–22.5%, Madrid 8.5–20.5%, Comunitat Valenciana 8.8–29.35% (11 tramos, the NEW Ley 5/2026 scale) — with the per-CCAA mínimos (Madrid €5,956.65, Valencia €6,105, Andalucía €5,790, Galicia €5,789, Cataluña the state €5,550); the mínimo is applied as scale-on-mínimo deducted from the cuota, never subtracted from the base. Art. 20 reducción (€7,302 tapering to €0 at €19,747.50), DA 61ª low-income deduction (€590.89 to €17,094, tapering to €0 at €20,048.45), employee Social Security 6.50% / 6.55% to the €5,101.20/month base plus solidaridad, AEAT retención (art. 101, tipo truncated to two decimals) shown next to the annual liability with the refund/payable on Renta, 14 pagas with no Social Security on the extra pays, SMI €17,094, contractual overtime (no statutory premium). Tested against the three research worked examples plus the €30,000 cross-check table for all five CCAAs (see tests/es-2026.test.ts). The brief&apos;s FOGASA-as-employee error was caught and corrected (FOGASA 0.20% is employer-only; the employee 6.50% is CC 4.70% + desempleo 1.55% + FP 0.10% + MEI 0.15%). The other 10 CCAAs are not offered, País Vasco and Navarra (foral) are excluded, CCAA deducciones are not modelled, and the SMI withholding figure (3.45% by the algorithm vs ~3.06% in one secondary source) is documented — see the Spain limitations above.</li>
            <li><strong>2026-12-10 — jp-2026.1:</strong> first Japan engine. Calendar 2026 (Reiwa 8): national income tax 5–45% by the NTA No.2260 quick-calculation table (read directly on the NTA page in this build) + 2.1% reconstruction surtax; employment income deduction (minimum ¥740,000) and basic deduction (¥1,040,000 at total income ≤ ¥4,890,000) for 2026–27; resident tax 10% on prior-year income with the statutory adjustment deduction (fixed ¥50,000 difference, ¥2,500 floor) and the first-year ¥0 rule; social insurance on actual pay (SMR grades approximated — see the Japan limitations above) with the pension/health SMR caps and the bonus caps; banded overtime (+25% / +50% beyond 60 h / +35% rest-day / +25% night, stacking) with Article 36 and cap warnings; non-resident flat 20.42% (NTA No.12006). Five verified Kyōkai Kenpo prefectures (Tokyo, Osaka, Hokkaidō, Niigata, Saga) plus a custom rate. Tested against the two research worked examples (¥5,000,000 → ¥3,932,376/yr; ¥4,000,000 → ¥3,177,911/yr) plus NTA&apos;s own ¥7,000,000 example, the deduction tables, the adjustment-deduction formula, the SI caps, the prefecture rates, the non-resident flat rate and the OT bands (see tests/jp-2026.test.ts). The NTA No.1410 and No.1199 pages did not load in this build — their tables are verified against NTA&apos;s amendment outline as reproduced by the cited sources (flagged in the engine file). Single, no dependents only — spouse/dependent deductions, the income amount adjustment deduction and monthly withholding are not modelled.</li>
            <li><strong>2026-12-10 — br-2026.1:</strong> first Brazil engine. Calendar 2026, CLT employee: progressive INSS to the R$ 8,475.55 ceiling (max R$ 988.09/month — slices summed unrounded, rounded once, cross-checked against the official &quot;parcela a deduzir&quot; shortcut); monthly IRRF with the base = gross − max(legal deductions, simplified R$ 607.20); the Lei 15.270/2025 reduction computed on the GROSS salary — the research file&apos;s ambiguity is RESOLVED in this build on Receita Federal&apos;s own published examples (Ex. 4 applies 0.133145 × the R$ 6,000 salary; Ex. 5 states the table uses the salary value, &quot;e não o da base de cálculo&quot;), read directly 2026-12-10; FGTS 8% employer-only, display-only; 13th salary with separate INSS/IRRF and the two instalments; vacation month (salary + 1/3); banded overtime (+50% / double Sundays &amp; holidays / +20% night, DSR reflex) with the date-aware EC 141/2026 divisor (220 Jan–Nov, 210 Dec 2026 — confirmed on an official Planalto page in this build, Decreto 13.173/2026; the STF liminar transition rule is not modelled). Tested against both research worked examples (R$ 4,000 → R$ 3,631.40/mo; R$ 6,000 → R$ 4,973.39/mo, net 13th the same) plus the INSS ceiling, the reduction taper (R$ 5,000 / R$ 7,350 boundaries), dependant/alimony deductions, the proportional 13th, the OT bands and the December divisor (see tests/br-2026.test.ts). The high-income surcharge (annual income above R$ 600,000) is NOT modelled — warned. The CLT text on Planalto was not opened in this build — the overtime rules rest on four agreeing secondary legal summaries (flagged in the engine file).</li>
            <li><strong>2026-12-10 — mx-2026.1:</strong> first Mexico engine — all 15 countries are now implemented. Calendar 2026, asalariado (régimen general): per-period ISR tables transcribed row-for-row from the Anexo 8 PDF itself (monthly B-V, quincenal B-IV, weekly B-II) + the annual art. 152 table, read directly on sat.gob.mx in this build; the subsidio para el empleo as a CLIFF at $11,492.66/month ($535.65 Feb–Dec, $536.21 January) and credited against the annual ISR in the ajuste anual (LISR art. 97, decree art. décimo); employee IMSS 2.375% of the SBC + 0.40% above 3 UMA, SBC cap 25 UMA, the integration factor computed from aguinaldo/vacation/prima and rounded to four decimals (1.0493 at minimum legal benefits); minimum-wage exemption (general $9,582.47 / ZLFN $13,409.80 per month); 2026 LFT overtime bands (first 9 h/week double, next ≤4 h triple, hard stop 13 h — decree read directly on dof.gob.mx), Sunday premium +25% and rest-day double pay; aguinaldo (min. 15 days) with the 30-UMA exemption ($3,519.30) taxed in the annual view; date-aware UMA (2025 UMA in January). Tested against both research worked examples ($10,000 → $9,554.10/mo; $20,000 → $17,069.02/mo) plus the ISR tables (the quincenal table is NOT the monthly table halved), the subsidio cliff, the IMSS cap, the OT bands, the aguinaldo and the minimum-wage exemption (see tests/mx-2026.test.ts). The research file&apos;s MX-1 monthly-SBC intermediate was $0.01 low against its own inputs (engine is formula-faithful, $10,632.91). The subsidio&apos;s DOF decree text and the IMSS table were not read on an official page in this build — four and five agreeing sources respectively (flagged in the engine file); catorcenal pay is not offered (no Anexo 8 14-day table).</li>
            <li><strong>2026-12-10 — in-2026.1:</strong> first India engine. FY 2025–26 (AY 2026–27): new regime (s.115BAC — nil to ₹4L, 5% to ₹8L, 10% to ₹12L, 15% to ₹16L, 20% to ₹20L, 25% to ₹24L, 30% above; ₹75,000 standard deduction; §87A rebate up to ₹60,000 at taxable ≤ ₹12L with marginal relief just above) and old regime (nil to ₹2.5L, 5% to ₹5L, 20% to ₹10L, 30% above; ₹50,000 standard deduction; HRA exemption by the Rule 2A least-of-three formula; §80C capped at ₹1,50,000; §87A rebate up to ₹12,500 at taxable ≤ ₹5L), computed side by side with the cheaper regime flagged; surcharge 10% / 15% / 25% / 25% (new, capped) or 37% (old) with marginal relief at each threshold; 4% Health &amp; Education Cess; EPF 12% with the ₹25,000/month ceiling (S.O. 5109(E), from 17 Sep 2026) and the capped/full toggle, ₹15,000 ceiling selectable for FY 2025-26 payslips; ESI 0.75% with the ₹21,000/month coverage ceiling (₹25,000 disabled); professional tax for five verified states (Maharashtra gender-specific, Karnataka, West Bengal, Telangana, Delhi ₹0) plus a custom-PT input; Factories Act 2× overtime (default). Tested against the two research worked examples plus §87A boundary/marginal relief, surcharge marginal relief (₹51 lakh: surcharge cut ₹1,11,000 → ₹70,000), HRA limbs, EPF ceiling/toggle, ESI coverage, all five PT states and overtime (see tests/in-2026.test.ts). The slabs, surcharge table, §87A limits, cess and surcharge marginal relief were read directly on the Income Tax Department&apos;s AY 2026-27 rates page and the EPF ceiling directly on the Gazette notification PDF in this build; the standard deduction figures and the ESI pages were not read directly on the official sites (corroborated by multiple sources — flagged in the engine file). Tamil Nadu professional tax and the EPF September 2026 split month are not modelled — see the India limitations above.</li>
            <li><strong>2026-12-10 — usa50-tier-a:</strong> first USA-50 Tier A build (19 calculators). Pub. 15-T Step-2-Checkbox withholding tables implemented in full (us-2026.1) — Step 2 results are exact lookups, not approximations. New pages: biweekly paycheck, paycheck tax, weighted-average overtime, California overtime, and state paycheck calculators for California (EDD Method B; FTB Tax Table ≤ $100,000 unverified — footnote mandatory), North Carolina, Tennessee ($0 state tax), South Carolina (Act 110 liability shown separately from WH-1603F withholding), Indiana (92/92 county rates), Ohio (flat 2.75% + $332), Virginia (Tax Table $0–$98,356, no $50,000 cutoff), Michigan, Maryland (24/24 counties), Missouri and Oklahoma. Corrections applied: &ldquo;15 countries&rdquo; marketing copy removed from the footer, homepage, directory and methodology scope text; Child Tax Credit $2,200 max / $1,700 refundable (Rev. Proc. 2025-32 §4.05); California separately-paid overtime withholding 6.6% (10.23% is bonuses/stock only); federal resolutions MFS 37% base $103,291.75, HoH 24% upper $201,750, standard deductions $16,100 / $32,200 / $24,150. Every new calculator has definition, step-by-step formula, FAQ, PNG/SVG/Print/Share/Copy Link export and ≥2 exact-to-cent test vectors (see tests/us-federal-tools.test.ts, tests/us-overtime.test.ts, tests/us-states-a.test.ts, tests/us-states-b.test.ts). Nevada, Idaho, Arizona, NYC, New York and Military Pay are NOT in this build — Nevada is still blocked (HTTP 429), Idaho/Arizona/NYC/NY tables are unpublished until January 2027, and Military Pay is a no-go on current evidence.</li>
          </ul>
        </section>
      </div>
    </main>
    </>
  );
}