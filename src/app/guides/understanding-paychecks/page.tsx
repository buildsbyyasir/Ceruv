import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Understanding Paychecks: A Guide to Deductions & Taxes",
  description:
    "What every line on your pay stub means — gross pay, federal withholding, Social Security, Medicare and pre-tax deductions, on verified 2026 US rules.",
  alternates: { canonical: "https://ceruv.com/guides/understanding-paychecks" },
};

/**
 * Engine-verified worked example (Ceruv us-2026.1, federal only):
 * $100,000 salary, biweekly, Single, 6% 401(k).
 * Gross $3,846.15 · 401(k) −$230.77 · Federal −$455.77 ·
 * Social Security −$238.46 · Medicare −$55.77 · Net $2,865.38.
 */
const FLOW = [
  { label: "Gross Pay", value: "$3,846.15", note: "$100,000 salary · biweekly · Single", kind: "plain" },
  { label: "Minus Pre-Tax Deductions", value: "−$230.77", note: "6% 401(k) — lowers federal withholding wages only", kind: "minus" },
  { label: "Taxable Income", value: "$3,615.38", note: "Gross pay less pre-tax deductions", kind: "plain" },
  { label: "Minus Mandatory Taxes", value: "−$750.00", note: "Federal $455.77 · Social Security $238.46 · Medicare $55.77", kind: "minus" },
  { label: "Minus Post-Tax Deductions", value: "−$0.00", note: "No post-tax deductions in this example", kind: "minus" },
  { label: "Net Take-Home Pay", value: "$2,865.38", note: "Per paycheck · $74,500.00 a year", kind: "net" },
] as const;

const TABLE_ROWS = [
  { line: "Gross pay", what: "Salary divided by pay periods, before anything is taken out", amount: "$3,846.15" },
  { line: "Pre-tax 401(k)", what: "Lowers federal withholding wages; Social Security and Medicare still figured on full pay", amount: "−$230.77" },
  { line: "Federal income tax", what: "Withheld per IRS Publication 15-T, based on pay, frequency, filing status and W-4", amount: "−$455.77" },
  { line: "Social Security (6.2%)", what: "Only on the first $184,500 of wages in 2026", amount: "−$238.46" },
  { line: "Medicare (1.45%)", what: "On all wages, plus 0.9% Additional Medicare over $200,000", amount: "−$55.77" },
  { line: "State tax", what: "Depends on your work state; $0 in the nine no-income-tax states", amount: "$0.00 in this federal-only example" },
  { line: "Net take-home pay", what: "What lands in your bank account per paycheck", amount: "$2,865.38" },
];

const TIPS = [
  {
    title: "Check Your W-4 First",
    body: "If a line on your stub differs from the calculator by more than a few dollars, check your W-4 and your pre-tax deductions first — those two explain most gaps.",
    icon: (
      <>
        <rect x="12" y="8" width="40" height="48" rx="3" />
        <path d="M20 18h24M20 26h24M20 34h14" />
        <path d="M44 42l4 4 8-8" />
      </>
    ),
  },
  {
    title: "Pre-Tax Lowers Federal Tax Only",
    body: "A pre-tax 401(k) or health premium lowers the wages your federal withholding is figured on. It does not lower your Social Security or Medicare wages.",
    icon: (
      <>
        <path d="M32 8v48M40 16c0-4-4-6-8-6s-8 2-8 6 4 6 8 6 8 2 8 6-4 6-8 6-8-2-8-6" />
        <circle cx="32" cy="32" r="22" />
      </>
    ),
  },
  {
    title: "Watch the Social Security Cap",
    body: "Social Security stops once year-to-date wages pass $184,500 in 2026, so later paychecks are larger. Medicare has no cap.",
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
        <linearGradient id="upIconGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6366F1" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
      <g stroke="url(#upIconGrad)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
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
      "name": "Understanding Paychecks: A Guide to Deductions & Taxes",
      "url": "https://ceruv.com/guides/understanding-paychecks",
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
          "name": "Understanding Paychecks: A Guide to Deductions & Taxes",
          "item": "https://ceruv.com/guides/understanding-paychecks"
        }
      ]
    },
    {
      "@type": "Article",
      "headline": "Understanding Paychecks: A Guide to Deductions & Taxes",
      "mainEntityOfPage": "https://ceruv.com/guides/understanding-paychecks"
    }
  ]
};

export default function UnderstandingPaychecks() {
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
          <span className="font-semibold text-[#0F1524]">Understanding Paychecks</span>
        </nav>

        <div className="mx-auto mt-8 max-w-[820px] text-center">
          <p className="inline-block rounded-full bg-[#E4E9FD] px-4 py-1.5 text-[11px] font-bold uppercase tracking-[.14em] text-[#4F46E5]">
            Educational Guide · No Sign-In Required · Verified 2026 Tax Rules
          </p>
          <h1 className="mt-5 text-4xl font-bold leading-[1.08] tracking-[-.03em] text-[#0F1524] md:text-[2.75rem]">
            Understanding Paychecks: A Guide to Deductions &amp; Taxes
          </h1>
          <p className="mt-4 max-w-[620px] mx-auto text-base leading-7 text-[#4B5563]">
            A pay stub is a short document with a lot packed into it. This guide explains each line in plain
            language, using the 2026 US rules Ceruv&apos;s calculators are built on.
          </p>
          <p className="mt-4 text-xs font-semibold text-[#4B5563]">Verified for 2026 · 3 min read</p>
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
              Gross pay is what you earned before anything is taken out — your salary divided by pay periods, or
              your hourly rate times hours worked, plus overtime premium and any bonus. Everything else on the stub
              is a subtraction from this number.
            </p>
            <h3 className="mt-4 text-sm font-bold text-[#0F1524]">What&apos;s included:</h3>
            <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm text-[#4B5563]">
              <li>✓ Base Salary / Hourly Wages</li>
              <li>✓ Overtime Pay</li>
              <li>✓ Bonuses &amp; Commissions</li>
              <li>✓ Holiday &amp; Vacation Pay</li>
            </ul>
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
              Net pay is gross pay minus federal income-tax withholding, Social Security, Medicare, state tax where
              it applies, and any pre-tax or post-tax deductions such as a 401(k).
            </p>
            <h3 className="mt-4 text-sm font-bold text-[#0F1524]">What&apos;s taken out:</h3>
            <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm text-[#4B5563]">
              <li>✓ Federal Income Tax</li>
              <li>✓ State &amp; Local Taxes</li>
              <li>✓ FICA (Social Security &amp; Medicare)</li>
              <li>✓ Health Insurance &amp; 401(k)</li>
              <li>✓ Post-tax deductions</li>
            </ul>
            <p className="mt-4 inline-block rounded-full bg-[#F4F6FA] px-3 py-1.5 text-xs font-bold text-[#4F46E5]">
              The Money in Your Bank Account
            </p>
          </section>
        </div>

        {/* Flow diagram — worked example */}
        <section aria-label="From gross pay to net pay" className="mx-auto mt-8 max-w-[980px] rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)] md:p-8">
          <h2 className="text-xl font-bold text-[#0F1524]">From Gross Pay to Net Pay: How Your Check Changes</h2>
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
                  <span className={step.kind === "minus" ? "text-base font-bold text-[#B94A3D]" : "text-base font-bold"}>{step.value}</span>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-xs leading-5 text-[#4B5563]">
            Worked example computed with the Ceruv 2026 engine (us-2026.1) — $100,000 salary, biweekly, Single, 6%
            401(k), federal only.
          </p>
        </section>

        {/* Line-by-line table */}
        <section aria-label="What's deducted from your gross pay" className="mx-auto mt-8 max-w-[980px]">
          <h2 className="text-2xl font-bold tracking-[-.02em] text-[#0F1524]">What&apos;s Deducted From Your Gross Pay?</h2>
          <div className="mt-4 overflow-x-auto rounded-[14px] border border-[#E6EAF0] bg-white shadow-[0_1px_3px_rgba(15,21,36,0.05)]">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E6EAF0] bg-[#F4F6FA] text-xs uppercase tracking-wider text-[#4B5563]">
                  <th scope="col" className="px-5 py-3 font-bold">Pay Stub Line</th>
                  <th scope="col" className="px-5 py-3 font-bold">What It Is</th>
                  <th scope="col" className="px-5 py-3 font-bold">Example ($3,846.15 Gross)</th>
                </tr>
              </thead>
              <tbody>
                {TABLE_ROWS.map((r) => (
                  <tr key={r.line} className="border-b border-[#E6EAF0] last:border-0">
                    <td className="px-5 py-3 font-semibold text-[#0F1524]">{r.line}</td>
                    <td className="px-5 py-3 text-[#4B5563]">{r.what}</td>
                    <td className="px-5 py-3 font-semibold text-[#0F1524]">{r.amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Existing sections, restyled */}
        <div className="mx-auto mt-10 max-w-[980px] space-y-10">
          <section>
            <h2 className="text-2xl font-bold tracking-[-.02em] text-[#0F1524]">Federal income-tax withholding</h2>
            <p className="mt-3 text-base leading-8 text-[#4B5563]">
              Your employer withholds federal income tax from each paycheck using IRS Publication 15-T. The amount
              depends on your pay, pay frequency, filing status and the entries on your Form W-4. Withholding is not
              your final tax bill: your actual tax is figured once a year from total income minus the standard
              deduction — $16,100 single, $32,200 married filing jointly, $24,150 head of household in 2026 (IRS
              Rev. Proc. 2025-32). If withholding was higher than the tax you owe, you get a refund; if lower, you
              owe the difference at filing.
            </p>
          </section>
          <section>
            <h2 className="text-2xl font-bold tracking-[-.02em] text-[#0F1524]">Social Security and Medicare (FICA)</h2>
            <p className="mt-3 text-base leading-8 text-[#4B5563]">
              Social Security is 6.2% of wages, but only on the first $184,500 of wages in 2026 — once
              year-to-date wages pass that cap, Social Security stops and later paychecks are larger. Medicare is
              1.45% of all wages, plus 0.9% Additional Medicare on wages over $200,000. These are the employee
              shares; your employer pays its own share on top.
            </p>
          </section>
          <section>
            <h2 className="text-2xl font-bold tracking-[-.02em] text-[#0F1524]">Pre-tax deductions</h2>
            <p className="mt-3 text-base leading-8 text-[#4B5563]">
              A pre-tax 401(k) contribution lowers the wages your federal withholding is figured on, so less federal
              tax is withheld. It does not lower your Social Security or Medicare wages — those are still figured on
              your full pay. Health-insurance premiums taken pre-tax work the same way for federal withholding.
            </p>
          </section>
          <section>
            <h2 className="text-2xl font-bold tracking-[-.02em] text-[#0F1524]">State tax</h2>
            <p className="mt-3 text-base leading-8 text-[#4B5563]">
              Your work state decides the state line. The nine no-income-tax states (Alaska, Florida, Nevada, New
              Hampshire, South Dakota, Tennessee, Texas, Washington, Wyoming) are $0 on wages. Ceruv models state
              tax for California, North Carolina, South Carolina, Indiana, Ohio, Virginia, Michigan, Maryland,
              Missouri and Oklahoma; every other state is not modelled yet and the calculator says so instead of
              guessing.
            </p>
          </section>
          <section>
            <h2 className="text-2xl font-bold tracking-[-.02em] text-[#0F1524]">Check your own numbers</h2>
            <p className="mt-3 text-base leading-8 text-[#4B5563]">
              Enter your salary in the{" "}
              <Link href="/calculators/paycheck" className="font-semibold text-[#0F1524] underline underline-offset-2">paycheck calculator</Link>{" "}
              and compare each line with your pay stub. If a line differs by more than a few dollars, check your
              W-4 and your pre-tax deductions first — those two explain most gaps.
            </p>
          </section>
        </div>

        {/* Tips */}
        <section aria-label="Tips for reading your paycheck" className="mx-auto mt-10 max-w-[980px]">
          <h2 className="text-2xl font-bold tracking-[-.02em] text-[#0F1524]">Tips for Reading Your Paycheck</h2>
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
            <li>IRS Publication 15-T (2026), Federal Income Tax Withholding Methods</li>
            <li>IRS Rev. Proc. 2025-32 — 2026 tax brackets, standard deductions, child tax credit ($2,200)</li>
            <li>Social Security Administration — 2026 wage base $184,500</li>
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