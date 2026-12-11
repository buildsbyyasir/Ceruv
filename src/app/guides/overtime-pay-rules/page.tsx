import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Overtime Pay Rules: How to Calculate Extra Hours",
  description:
    "Time-and-a-half, double time, the FLSA 40-hour week, and the 2026 qualified-overtime deduction at filing — what overtime is actually worth.",
  alternates: { canonical: "https://ceruv.com/guides/overtime-pay-rules" },
};

/**
 * Worked example from the existing article (arithmetic, no tax engine
 * involved — overtime is taxed like regular pay):
 * $25/hour, 45 hours/week: 40 × $25 = $1,000.00 regular;
 * 5 × $37.50 = $187.50 overtime; gross $1,187.50 for the week.
 */
const FLOW = [
  { label: "Regular Pay — 40 Hours", value: "$1,000.00", note: "40 hours × $25.00 per hour", kind: "plain" },
  { label: "Overtime Pay — 5 Hours at 1.5×", value: "+$187.50", note: "5 hours × $37.50 per hour", kind: "plain" },
  { label: "Gross Pay for the Week", value: "$1,187.50", note: "Before tax — overtime is taxed like any other income", kind: "plain" },
  { label: "Net Take-Home Pay", value: "Lower than $1,187.50", note: "Federal withholding, Social Security and Medicare apply — run the overtime calculator for your net figure", kind: "net" },
] as const;

const TABLE_ROWS = [
  { rule: "FLSA time-and-a-half", what: "At least 1.5× the regular rate for hours over 40 in a workweek, nonexempt employees", detail: "DOL Fact Sheet #23" },
  { rule: "Double time (2×)", what: "Not a federal requirement — from a contract, union agreement, or state law", detail: "California: 2× over 12 hours in a day" },
  { rule: "California daily overtime", what: "1.5× over 8 hours in a day (or 40 in a week); 2× over 12 hours in a day, plus seventh-day rules", detail: "Use the California overtime calculator" },
  { rule: "Weighted average", what: "Two different rates in one week? The FLSA requires a weighted-average regular rate", detail: "29 CFR 778.115" },
  { rule: "2026 overtime deduction", what: "The FLSA “half” of time-and-a-half only, up to $12,500 a year ($25,000 married filing jointly)", detail: "Claimed at filing, not in your paycheck" },
  { rule: "Deduction phase-out", what: "Phases out over $150,000 of modified adjusted gross income ($300,000 joint)", detail: "Overtime is never “tax-free” in your paycheck" },
];

const TIPS = [
  {
    title: "Know Your Regular Rate",
    body: "The “regular rate” is not always the hourly rate on the offer letter: shift differentials, commissions and non-discretionary bonuses go into it; discretionary bonuses, gifts and pay for time not worked do not.",
    icon: (
      <>
        <circle cx="32" cy="32" r="22" />
        <path d="M32 20v12l8 5" />
      </>
    ),
  },
  {
    title: "California Plays by Different Rules",
    body: "California requires 1.5× over 8 hours in a day and 2× over 12 hours in a day, plus rules for the seventh consecutive day of work. Use the California overtime calculator for California hours.",
    icon: (
      <>
        <rect x="10" y="14" width="44" height="36" rx="3" />
        <path d="M10 24h44M18 14v-4M46 14v-4" />
        <path d="M22 36l6-6 6 6" />
      </>
    ),
  },
  {
    title: "The Deduction Comes at Filing",
    body: "The 2026 qualified-overtime deduction is claimed when you file your return, not taken out of your paycheck — unless you put it on a new W-4. Overtime pay is still withheld on like regular pay.",
    icon: (
      <>
        <rect x="12" y="8" width="40" height="48" rx="3" />
        <path d="M20 18h24M20 26h24M20 34h14" />
        <path d="M44 42l4 4 8-8" />
      </>
    ),
  },
];

function GradIcon({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 64 64" className="h-10 w-10" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="otIconGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6366F1" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
      <g stroke="url(#otIconGrad)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </g>
    </svg>
  );
}

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Overtime Pay Rules: How to Calculate Extra Hours",
      "url": "https://ceruv.com/guides/overtime-pay-rules",
      "applicationCategory": "FinanceApplication",
      "operatingSystem": "Web browser",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD"
      },
      "inLanguage": "en-US"
    },
    {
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
          "name": "Guides",
          "item": "https://ceruv.com/guides"
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "Overtime Pay Rules: How to Calculate Extra Hours",
          "item": "https://ceruv.com/guides/overtime-pay-rules"
        }
      ]
    },
    {
      "@type": "Article",
      "headline": "Overtime Pay Rules: How to Calculate Extra Hours",
      "mainEntityOfPage": "https://ceruv.com/guides/overtime-pay-rules"
    }
  ]
};

export default function OvertimePayRules() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    <main className="bg-[#F3F7FB]">
      <div className="mx-auto max-w-[1200px] px-5 py-10 md:px-8 md:py-14">
        <nav aria-label="Breadcrumb" className="text-sm text-[#4B5563]">
          <Link href="/" className="hover:text-[#4F46E5]">Home</Link>
          <span className="mx-2 text-[#9AA3B2]">/</span>
          <Link href="/guides" className="hover:text-[#4F46E5]">Guides</Link>
          <span className="mx-2 text-[#9AA3B2]">/</span>
          <span className="font-semibold text-[#0F1524]">Overtime Pay Rules</span>
        </nav>

        <div className="mx-auto mt-8 max-w-[820px] text-center">
          <p className="inline-block rounded-full bg-[#E4E9FD] px-4 py-1.5 text-[11px] font-bold uppercase tracking-[.14em] text-[#4F46E5]">
            Educational Guide · No Sign-In Required · Verified 2026 Tax Rules
          </p>
          <h1 className="mt-5 text-4xl font-bold leading-[1.08] tracking-[-.03em] text-[#0F1524] md:text-[2.75rem]">
            Overtime Pay Rules: How to Calculate Extra Hours
          </h1>
          <p className="mt-4 max-w-[620px] mx-auto text-base leading-7 text-[#4B5563]">
            Extra hours are worth more than regular hours — but not as much as the headline rate suggests, because
            overtime pay is taxed like any other income. This guide covers the rules and the maths.
          </p>
          <p className="mt-4 text-xs font-semibold text-[#4B5563]">Verified for 2026 · 3 min read</p>
        </div>

        {/* Time-and-a-half vs double time two-column cards */}
        <div className="mx-auto mt-10 grid max-w-[980px] gap-4 md:grid-cols-2">
          <section aria-label="Time-and-a-half" className="rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)]">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-[#E4E9FD]">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="#4F46E5" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
              </span>
              <div>
                <h2 className="text-lg font-bold text-[#0F1524]">Time-and-a-Half · 1.5×</h2>
                <p className="text-xs text-[#4B5563]">The federal floor for overtime</p>
              </div>
            </div>
            <h3 className="mt-5 text-sm font-bold text-[#0F1524]">Key Concept:</h3>
            <p className="mt-1 text-sm leading-6 text-[#4B5563]">
              Under the Fair Labor Standards Act, non-exempt employees must be paid at least 1.5× their regular
              rate for hours over 40 in a workweek.
            </p>
            <h3 className="mt-4 text-sm font-bold text-[#0F1524]">Key formula:</h3>
            <p className="mt-1 text-sm leading-6 text-[#4B5563]">
              Overtime Pay = Regular Hourly Rate × 1.5 × Overtime Hours<br />At $25 an hour: 5 overtime hours =
              5 × $37.50 = $187.50
            </p>
            <p className="mt-4 inline-block rounded-full bg-[#F4F6FA] px-3 py-1.5 text-xs font-bold text-[#4F46E5]">
              Required by the FLSA
            </p>
          </section>

          <section aria-label="Double time" className="rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)]">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-[#E4E9FD]">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="#4F46E5" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <circle cx="8" cy="12" r="5" />
                  <circle cx="17" cy="12" r="5" />
                </svg>
              </span>
              <div>
                <h2 className="text-lg font-bold text-[#0F1524]">Double Time · 2×</h2>
                <p className="text-xs text-[#4B5563]">From contract, union, or state law</p>
              </div>
            </div>
            <h3 className="mt-5 text-sm font-bold text-[#0F1524]">Key Concept:</h3>
            <p className="mt-1 text-sm leading-6 text-[#4B5563]">
              Double time is not a federal requirement — it comes from an employment contract, a union agreement,
              or state law. California is the main exception in practice.
            </p>
            <h3 className="mt-4 text-sm font-bold text-[#0F1524]">California rule:</h3>
            <p className="mt-1 text-sm leading-6 text-[#4B5563]">
              2× over 12 hours in a day, plus rules for the seventh consecutive day of work — and 1.5× over 8
              hours in a day (or 40 in a week).
            </p>
            <p className="mt-4 inline-block rounded-full bg-[#F4F6FA] px-3 py-1.5 text-xs font-bold text-[#4F46E5]">
              Check Your Contract &amp; State Law
            </p>
          </section>
        </div>

        {/* Flow diagram — worked example */}
        <section aria-label="Worked example: 45 hours at $25 an hour" className="mx-auto mt-8 max-w-[980px] rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)] md:p-8">
          <h2 className="text-xl font-bold text-[#0F1524]">From Regular Pay to Gross Pay: A Quick Example</h2>
          <ol className="mt-6 space-y-2">
            {FLOW.map((step, i) => (
              <li key={step.label} className="flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E4E9FD] text-xs font-bold text-[#4F46E5]">{i + 1}</span>
                <div
                  className={
                    step.kind === "net"
                      ? "flex flex-1 flex-wrap items-center justify-between gap-2 rounded-[10px] bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] px-4 py-3 text-white shadow-[0_8px_20px_rgba(79,70,229,.35)]"
                      : "flex flex-1 flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[#E6EAF0] bg-[#F4F6FA] px-4 py-3"
                  }
                >
                  <span>
                    <span className="block text-sm font-bold">{step.label}</span>
                    <span className={step.kind === "net" ? "block text-xs text-white/80" : "block text-xs text-[#4B5563]"}>{step.note}</span>
                  </span>
                  <span className="text-base font-bold">{step.value}</span>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-xs leading-5 text-[#4B5563]">
            At $25 an hour, 45 hours in a week: 40 hours at $25 ($1,000) plus 5 overtime hours at $37.50 ($187.50)
            gives $1,187.50 gross for the week — before tax.
          </p>
        </section>

        {/* Rules table */}
        <section aria-label="Overtime rules at a glance" className="mx-auto mt-8 max-w-[980px]">
          <h2 className="text-2xl font-bold tracking-[-.02em] text-[#0F1524]">Overtime Rules at a Glance</h2>
          <div className="mt-4 overflow-x-auto rounded-[14px] border border-[#E6EAF0] bg-white shadow-[0_1px_3px_rgba(15,21,36,0.05)]">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E6EAF0] bg-[#F4F6FA] text-xs uppercase tracking-wider text-[#4B5563]">
                  <th scope="col" className="px-5 py-3 font-bold">Rule</th>
                  <th scope="col" className="px-5 py-3 font-bold">What It Means</th>
                  <th scope="col" className="px-5 py-3 font-bold">Source / Note</th>
                </tr>
              </thead>
              <tbody>
                {TABLE_ROWS.map((r) => (
                  <tr key={r.rule} className="border-b border-[#E6EAF0] last:border-0">
                    <td className="px-5 py-3 font-semibold text-[#0F1524]">{r.rule}</td>
                    <td className="px-5 py-3 text-[#4B5563]">{r.what}</td>
                    <td className="px-5 py-3 text-[#4B5563]">{r.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Existing sections, restyled */}
        <div className="mx-auto mt-10 max-w-[980px] space-y-10">
          <section>
            <h2 className="text-2xl font-bold tracking-[-.02em] text-[#0F1524]">The FLSA 40-hour week</h2>
            <p className="mt-3 text-base leading-8 text-[#4B5563]">
              Under the Fair Labor Standards Act, non-exempt employees must be paid at least 1.5× their regular
              rate for hours over 40 in a workweek (US Department of Labor, Fact Sheet #23). The
              &ldquo;regular rate&rdquo; is not always the hourly rate on the offer letter: shift differentials,
              commissions and non-discretionary bonuses go into it; discretionary bonuses, gifts and pay for time
              not worked do not. Worked two different rates in one week? The FLSA requires a weighted average —
              see the{" "}
              <Link href="/calculators/weighted-average-overtime" className="font-semibold text-[#0F1524] underline underline-offset-2">weighted average overtime calculator</Link>.
              Not every worker is covered: some salaried, executive, administrative and professional roles are
              exempt, and some industries have their own rules.
            </p>
          </section>
          <section>
            <h2 className="text-2xl font-bold tracking-[-.02em] text-[#0F1524]">Time-and-a-half, double time, and California</h2>
            <p className="mt-3 text-base leading-8 text-[#4B5563]">
              Time-and-a-half (1.5×) is the federal floor for overtime. Double time (2×) is not a federal
              requirement — it comes from an employment contract, a union agreement, or state law. California is
              the main exception in practice: state law requires 1.5× over 8 hours in a day (or 40 in a week) and
              2× over 12 hours in a day, plus rules for the seventh consecutive day of work. Use the{" "}
              <Link href="/calculators/california-overtime" className="font-semibold text-[#0F1524] underline underline-offset-2">California overtime calculator</Link>{" "}
              for California hours, and the{" "}
              <Link href="/calculators/overtime" className="font-semibold text-[#0F1524] underline underline-offset-2">overtime calculator</Link>{" "}
              for the general case.
            </p>
          </section>
          <section>
            <h2 className="text-2xl font-bold tracking-[-.02em] text-[#0F1524]">Overtime is taxed — the 2026 deduction is at filing</h2>
            <p className="mt-3 text-base leading-8 text-[#4B5563]">
              Overtime pay is taxable income, subject to federal withholding, Social Security and Medicare just like
              regular pay. A separate 2026 deduction for qualified overtime — the FLSA &ldquo;half&rdquo; of
              time-and-a-half only, up to $12,500 a year ($25,000 married filing jointly) — is claimed when you file
              your return, not taken out of your paycheck, unless you put it on a new W-4. The deduction phases out
              over $150,000 of modified adjusted gross income ($300,000 joint). Overtime is never
              &ldquo;tax-free&rdquo; in your paycheck.
            </p>
          </section>
        </div>

        {/* Tips */}
        <section aria-label="Tips for overtime pay" className="mx-auto mt-10 max-w-[980px]">
          <h2 className="text-2xl font-bold tracking-[-.02em] text-[#0F1524]">Tips for Getting Overtime Right</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {TIPS.map((t) => (
              <article key={t.title} className="rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)]">
                <GradIcon>{t.icon}</GradIcon>
                <h3 className="mt-4 text-base font-bold text-[#0F1524]">{t.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#4B5563]">{t.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* CTA banner */}
        <section aria-label="Calculate your own overtime pay" className="mx-auto mt-10 max-w-[980px]">
          <div className="flex flex-col items-start justify-between gap-5 rounded-[14px] border border-[#4F46E5]/30 bg-[#E4E9FD]/40 p-6 md:flex-row md:items-center md:p-8">
            <div>
              <h2 className="text-2xl font-bold tracking-[-.02em] text-[#0F1524]">Calculate Your Own Overtime Pay Instantly</h2>
              <p className="mt-2 text-sm leading-6 text-[#4B5563]">
                Try our free, verified overtime calculator. No account required, no sign-up.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/calculators/overtime"
                className="rounded-full bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] px-6 py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(79,70,229,.35)] transition-opacity hover:opacity-90"
              >
                Calculate Your Overtime Now →
              </Link>
              <Link
                href="/calculators"
                className="rounded-full border border-[#E6EAF0] bg-white px-6 py-3 text-sm font-semibold text-[#0F1524] hover:border-[#4F46E5] hover:text-[#4F46E5]"
              >
                Explore Free Calculators
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto mt-10 max-w-[980px] rounded-[14px] border border-[#E6EAF0] bg-white p-6 text-sm leading-7 text-[#4B5563] shadow-[0_1px_3px_rgba(15,21,36,0.05)]">
          <h2 className="text-base font-bold text-[#0F1524]">Sources</h2>
          <ul className="mt-2 list-disc pl-5">
            <li>US Department of Labor, Wage and Hour Division — Fact Sheet #23 (Overtime Pay Requirements of the FLSA)</li>
            <li>29 CFR 778.115 — weighted-average (multi-rate) overtime</li>
            <li>IRS Publication 15-T (2026) and Rev. Proc. 2025-32 — withholding and the qualified-overtime deduction</li>
          </ul>
          <p className="mt-3">Estimates only — not tax or legal advice.</p>
          <p className="mt-2">
            <Link href="/guides" className="font-semibold text-[#4F46E5]">← All guides</Link>
          </p>
        </section>
      </div>
    </main>
    </>
  );
}