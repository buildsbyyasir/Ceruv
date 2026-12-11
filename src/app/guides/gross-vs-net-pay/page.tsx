import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gross Pay vs Net Pay: What You Actually Keep",
  description:
    "Gross pay is the headline number; net pay is what your budget runs on. A worked 2026 example — $75,000 single, biweekly — and what makes the two differ.",
  alternates: { canonical: "https://ceruv.com/guides/gross-vs-net-pay" },
};

/**
 * Engine-verified worked example (Ceruv us-2026.1, federal only):
 * $75,000 salary, biweekly, Single, no 401(k).
 * Gross $2,884.62 · Federal −$295.00 · Social Security −$178.85 ·
 * Medicare −$41.83 · Net $2,368.94 per paycheck ($61,592.50 a year).
 */
const FLOW = [
  { label: "Gross Pay", value: "$2,884.62", note: "$75,000 salary · biweekly · Single", amount: "gross" },
  { label: "Minus Pre-Tax Deductions", value: "−$0.00", note: "No 401(k) in this example", amount: "minus" },
  { label: "Taxable Income", value: "$2,884.62", note: "Gross pay less pre-tax deductions", amount: "plain" },
  { label: "Minus Mandatory Taxes", value: "−$515.68", note: "Federal $295.00 · Social Security $178.85 · Medicare $41.83", amount: "minus" },
  { label: "Minus Post-Tax Deductions", value: "−$0.00", note: "No post-tax deductions in this example", amount: "minus" },
  { label: "Net Take-Home Pay", value: "$2,368.94", note: "Per paycheck · $61,592.50 a year", amount: "net" },
] as const;

const TABLE_ROWS = [
  { category: "Federal Income Tax", what: "Progressive tax withheld based on your Form W-4", impact: "10% to 22% typical", amount: "−$295.00" },
  { category: "FICA — Social Security", what: "Mandatory retirement system contribution", impact: "6.20% flat", amount: "−$178.85" },
  { category: "FICA — Medicare", what: "Mandatory healthcare system contribution", impact: "1.45% flat", amount: "−$41.83" },
  { category: "State & Local Taxes", what: "Varies by state; some states have 0%", impact: "0% to 5% typical", amount: "$0.00 in this federal-only example" },
  { category: "Pre-Tax Deductions", what: "401(k) retirement, health & dental premiums", impact: "Optional, set by employee", amount: "$0.00 in this example" },
  { category: "Post-Tax Deductions", what: "Roth 401(k), life insurance, voluntary deductions", impact: "Optional, employee choice", amount: "$0.00 in this example" },
];

const TIPS = [
  {
    title: "Adjust Your Form W-4",
    body: "Prevent owing money or getting a huge refund by matching withholding with your actual tax liability — W-4 Steps 2–4 move the federal line directly.",
    icon: (
      <>
        <rect x="12" y="8" width="40" height="48" rx="3" />
        <path d="M20 18h24M20 26h24M20 34h14" />
        <path d="M44 42l4 4 8-8" />
      </>
    ),
  },
  {
    title: "Leverage Pre-Tax Accounts",
    body: "401(k) and HSA contributions lower your taxable gross income, reducing the taxes you pay — but Social Security and Medicare are still figured on full pay.",
    icon: (
      <>
        <path d="M32 8v48M40 16c0-4-4-6-8-6s-8 2-8 6 4 6 8 6 8 2 8 6-4 6-8 6-8-2-8-6" />
        <circle cx="32" cy="32" r="22" />
      </>
    ),
  },
  {
    title: "Plan for Deductions Changes",
    body: "Annual insurance open enrollment changes your net pay even if your gross salary stays the same. Overtime and bonuses are taxable income too — bonuses are usually withheld at a flat 22%.",
    icon: (
      <>
        <rect x="10" y="14" width="44" height="36" rx="3" />
        <path d="M10 24h44M18 14v-4M46 14v-4" />
        <path d="M22 36l6-6 6 6" />
      </>
    ),
  },
];

function GradIcon({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 64 64" className="h-10 w-10" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="articleIconGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6366F1" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
      <g stroke="url(#articleIconGrad)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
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
      "name": "Gross Pay vs Net Pay: What You Actually Keep",
      "url": "https://ceruv.com/guides/gross-vs-net-pay",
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
          "name": "Gross Pay vs Net Pay: What You Actually Keep",
          "item": "https://ceruv.com/guides/gross-vs-net-pay"
        }
      ]
    },
    {
      "@type": "Article",
      "headline": "Gross Pay vs Net Pay: What You Actually Keep",
      "mainEntityOfPage": "https://ceruv.com/guides/gross-vs-net-pay"
    }
  ]
};

export default function GrossVsNetPay() {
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
          <span className="font-semibold text-[#0F1524]">Gross Pay vs. Net Pay</span>
        </nav>

        <div className="mx-auto mt-8 max-w-[820px] text-center">
          <p className="inline-block rounded-full bg-[#E4E9FD] px-4 py-1.5 text-[11px] font-bold uppercase tracking-[.14em] text-[#4F46E5]">
            Educational Guide · No Sign-In Required · Verified 2026 Tax Rules
          </p>
          <h1 className="mt-5 text-4xl font-bold leading-[1.08] tracking-[-.03em] text-[#0F1524] md:text-[2.75rem]">
            Gross Pay vs. Net Pay: What You Actually Keep
          </h1>
          <p className="mx-auto mt-4 max-w-[620px] text-base leading-7 text-[#4B5563]">
            The essential guide to understanding the difference between your total earnings and your actual
            take-home paycheck.
          </p>
          <p className="mt-4 text-xs font-semibold text-[#4B5563]">Verified for 2026 · 4 min read</p>
        </div>

        {/* Gross vs Net two-column cards */}
        <div className="mx-auto mt-10 grid max-w-[980px] gap-4 md:grid-cols-2">
          <section aria-label="Gross pay" className="rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)]">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-[#E4E9FD]">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="#4F46E5" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M12 2v20M17 6.5c0-1.9-2.2-3-5-3s-5 1.1-5 3 2 2.7 5 3 5 1.1 5 3-2.2 3-5 3-5-1.1-5-3" />
                </svg>
              </span>
              <div>
                <h2 className="text-lg font-bold text-[#0F1524]">Gross Pay</h2>
                <p className="text-xs text-[#4B5563]">Your total pre-tax earnings</p>
              </div>
            </div>
            <h3 className="mt-5 text-sm font-bold text-[#0F1524]">Key Concept:</h3>
            <p className="mt-1 text-sm leading-6 text-[#4B5563]">
              The total amount of money you earn before any taxes, deductions, or contributions are taken out.
            </p>
            <h3 className="mt-4 text-sm font-bold text-[#0F1524]">What&apos;s included:</h3>
            <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm text-[#4B5563]">
              <li>✓ Base Salary / Hourly Wages</li>
              <li>✓ Overtime Pay</li>
              <li>✓ Bonuses &amp; Commissions</li>
              <li>✓ Holiday &amp; Vacation Pay</li>
            </ul>
            <h3 className="mt-4 text-sm font-bold text-[#0F1524]">Key formula:</h3>
            <p className="mt-1 text-sm leading-6 text-[#4B5563]">
              Hourly Rate × Hours Worked = Gross Pay<br />Annual Salary ÷ Pay Periods = Gross Pay
            </p>
            <p className="mt-4 inline-block rounded-full bg-[#F4F6FA] px-3 py-1.5 text-xs font-bold text-[#4F46E5]">
              The Number on Your Job Offer
            </p>
          </section>

          <section aria-label="Net pay" className="rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)]">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-[#E4E9FD]">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="#4F46E5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="6" width="18" height="13" rx="2" />
                  <path d="M3 10h18M7 15h4" />
                </svg>
              </span>
              <div>
                <h2 className="text-lg font-bold text-[#0F1524]">Net Pay</h2>
                <p className="text-xs text-[#4B5563]">Your actual take-home pay</p>
              </div>
            </div>
            <h3 className="mt-5 text-sm font-bold text-[#0F1524]">Key Concept:</h3>
            <p className="mt-1 text-sm leading-6 text-[#4B5563]">
              The actual amount of money deposited into your bank account or written on your paycheck after all
              withholdings.
            </p>
            <h3 className="mt-4 text-sm font-bold text-[#0F1524]">What&apos;s taken out:</h3>
            <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm text-[#4B5563]">
              <li>✓ Federal Income Tax</li>
              <li>✓ State &amp; Local Taxes</li>
              <li>✓ FICA (Social Security &amp; Medicare)</li>
              <li>✓ Health Insurance &amp; 401(k)</li>
              <li>✓ Post-tax deductions</li>
            </ul>
            <h3 className="mt-4 text-sm font-bold text-[#0F1524]">Key formula:</h3>
            <p className="mt-1 text-sm leading-6 text-[#4B5563]">
              Gross Pay − Taxes − Deductions = Net Pay (Take-Home)
            </p>
            <p className="mt-4 inline-block rounded-full bg-[#F4F6FA] px-3 py-1.5 text-xs font-bold text-[#4F46E5]">
              The Money in Your Bank Account
            </p>
          </section>
        </div>

        {/* Flow diagram */}
        <section aria-label="From gross pay to net pay" className="mx-auto mt-8 max-w-[980px] rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)] md:p-8">
          <h2 className="text-xl font-bold text-[#0F1524]">From Gross Pay to Net Pay: How Your Check Changes</h2>
          <ol className="mt-6 space-y-2">
            {FLOW.map((step, i) => (
              <li key={step.label} className="flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E4E9FD] text-xs font-bold text-[#4F46E5]">{i + 1}</span>
                <div
                  className={
                    step.amount === "net"
                      ? "flex flex-1 flex-wrap items-center justify-between gap-2 rounded-[10px] bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] px-4 py-3 text-white shadow-[0_8px_20px_rgba(79,70,229,.35)]"
                      : "flex flex-1 flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[#E6EAF0] bg-[#F4F6FA] px-4 py-3"
                  }
                >
                  <span>
                    <span className="block text-sm font-bold">{step.label}</span>
                    <span className={step.amount === "net" ? "block text-xs text-white/80" : "block text-xs text-[#4B5563]"}>{step.note}</span>
                  </span>
                  <span className={step.amount === "minus" ? "text-base font-bold text-[#B94A3D]" : "text-base font-bold"}>{step.value}</span>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-xs leading-5 text-[#4B5563]">
            Worked example computed with the Ceruv 2026 engine (us-2026.1) — $75,000 salary, biweekly, Single, no
            401(k), federal only. Net pay is not &ldquo;salary after tax&rdquo; in the filing sense — filing-time
            credits, refunds and amounts owed are not in it.
          </p>
        </section>

        {/* Deductions table */}
        <section aria-label="What's deducted from your gross pay" className="mx-auto mt-8 max-w-[980px]">
          <h2 className="text-2xl font-bold tracking-[-.02em] text-[#0F1524]">What&apos;s Deducted From Your Gross Pay?</h2>
          <div className="mt-4 overflow-x-auto rounded-[14px] border border-[#E6EAF0] bg-white shadow-[0_1px_3px_rgba(15,21,36,0.05)]">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E6EAF0] bg-[#F4F6FA] text-xs uppercase tracking-wider text-[#4B5563]">
                  <th scope="col" className="px-5 py-3 font-bold">Category</th>
                  <th scope="col" className="px-5 py-3 font-bold">What It Is</th>
                  <th scope="col" className="px-5 py-3 font-bold">Average Percentage / Impact</th>
                  <th scope="col" className="px-5 py-3 font-bold">Example ($2,884.62 Gross)</th>
                </tr>
              </thead>
              <tbody>
                {TABLE_ROWS.map((r) => (
                  <tr key={r.category} className="border-b border-[#E6EAF0] last:border-0">
                    <td className="px-5 py-3 font-semibold text-[#0F1524]">{r.category}</td>
                    <td className="px-5 py-3 text-[#4B5563]">{r.what}</td>
                    <td className="px-5 py-3 text-[#4B5563]">{r.impact}</td>
                    <td className="px-5 py-3 font-semibold text-[#0F1524]">{r.amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Definitions + gap drivers (existing content) */}
        <div className="mx-auto mt-10 max-w-[980px]">
          <h2 className="text-2xl font-bold tracking-[-.02em] text-[#0F1524]">What makes the gap bigger or smaller</h2>
          <div className="mt-4 space-y-4 text-base leading-8 text-[#4B5563]">
            <p>
              <strong className="text-[#0F1524]">Filing status and W-4.</strong> Single, married filing jointly,
              head of household and married filing separately use different withholding tables. W-4 Steps 2–4 — a
              working spouse, child credits, extra deductions or extra withholding — move the federal line directly.
            </p>
            <p>
              <strong className="text-[#0F1524]">401(k).</strong> A pre-tax contribution lowers federal withholding
              wages, so less federal tax is withheld — but Social Security and Medicare are still figured on full pay.
            </p>
            <p>
              <strong className="text-[#0F1524]">Overtime and bonuses.</strong> Both are taxable income. Bonuses are
              usually withheld at a flat 22% in the US, which is why a bonus feels smaller than expected — the flat
              rate is withholding, not the final tax on it.
            </p>
            <p>
              <strong className="text-[#0F1524]">State.</strong> State tax is included for California, North
              Carolina, South Carolina, Indiana, Ohio, Virginia, Michigan, Maryland, Missouri and Oklahoma on their
              own Ceruv state pages; the nine no-income-tax states are $0; other states are not modelled yet.
            </p>
            <p>
              About 18% of gross pay never reaches the bank account in this example — and state tax, where it
              applies, takes more. Run your own salary in the{" "}
              <Link href="/calculators/paycheck" className="font-semibold text-[#0F1524] underline underline-offset-2">paycheck calculator</Link>{" "}
              to see your gap.
            </p>
          </div>
        </div>

        {/* Tips */}
        <section aria-label="Tips for managing your net take-home pay" className="mx-auto mt-10 max-w-[980px]">
          <h2 className="text-2xl font-bold tracking-[-.02em] text-[#0F1524]">Tips for Managing Your Net Take-Home Pay</h2>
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
        <section aria-label="Calculate your own net pay" className="mx-auto mt-10 max-w-[980px]">
          <div className="flex flex-col items-start justify-between gap-5 rounded-[14px] border border-[#4F46E5]/30 bg-[#E4E9FD]/40 p-6 md:flex-row md:items-center md:p-8">
            <div>
              <h2 className="text-2xl font-bold tracking-[-.02em] text-[#0F1524]">Calculate Your Own Net Pay Instantly</h2>
              <p className="mt-2 text-sm leading-6 text-[#4B5563]">
                Try our free, verified paycheck calculator. No account required, no sign-up.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/calculators/paycheck"
                className="rounded-full bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] px-6 py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(79,70,229,.35)] transition-opacity hover:opacity-90"
              >
                Calculate Your Paycheck Now →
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
            <li>IRS Publication 15-T (2026) — withholding; example figures from Ceruv&apos;s verified 2026 engine</li>
            <li>IRS Rev. Proc. 2025-32 — 2026 brackets and standard deductions</li>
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