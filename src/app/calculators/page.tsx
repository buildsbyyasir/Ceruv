import type { Metadata } from "next";
import Link from "next/link";
import { CalculatorDirectory } from "@/components/CalculatorDirectory";
import { FaqAccordion } from "@/components/calculator/FaqAccordion";

export const metadata: Metadata = {
  title: "Financial & Income Calculators — Free Paycheck, Salary & Overtime Tools",
  description:
    "Free paycheck, salary, hourly, overtime and take-home pay calculators with verified 2026 tax rules. No sign-up, no registration, no personal data required.",
  alternates: { canonical: "https://ceruv.com/calculators" },
};

/**
 * FAQ — the existing homepage questions, kept verbatim (no new facts).
 * The screenshot shows three questions; two of them ("Are Ceruv
 * calculators completely free?" / "Do I need to sign up?") are answered by
 * the existing "Do I need to create an account or sign up?" item below,
 * and "How often are the tax calculations updated?" has no verified
 * answer anywhere in the codebase, so it is not invented here.
 */
const FAQS = [
  {
    q: "How accurate are the paycheck calculations on Ceruv?",
    a: "Ceruv estimates from the inputs you enter and the verified 2026 rules for your country — federal brackets from IRS Rev. Proc. 2025-32, withholding from IRS Pub. 15-T, Social Security 6.2% to the $184,500 wage base and Medicare 1.45%. Your employer's payroll system applies your exact W-4, benefits, and state and local taxes, so treat the result as a planning estimate and compare it with your actual pay stub.",
  },
  {
    q: "What is the difference between Gross Pay and Net Pay?",
    a: "Gross pay is what you earn before anything is taken out. Net pay — your take-home pay — is what lands in your bank after federal income tax withholding, Social Security, Medicare, state tax where modelled, and any pre-tax deductions such as a 401(k). For a $75,000 salary paid biweekly, gross is $2,884.62 per paycheck and the federal-only take-home estimate is $2,368.94.",
  },
  {
    q: "What is the difference between tax withholding and the tax I actually owe?",
    a: "Withholding is what your employer takes out of each paycheck, figured per pay period — in the US, with IRS Publication 15-T Worksheet 1A. The tax you owe is figured once a year from your total income, the 2026 brackets and your standard deduction ($16,100 single, $32,200 married filing jointly, $24,150 head of household). If withholding was higher than what you owe, you get a refund; if it was lower, you owe the difference at filing. Ceruv shows both numbers so you can see the gap.",
  },
  {
    q: "How is overtime pay calculated?",
    a: "Under the FLSA, nonexempt employees earn time-and-a-half for hours over 40 in a workweek — and in California, also for hours over 8 in a day and double time over 12 hours in a day or over 8 hours on the seventh consecutive day. The overtime premium is part of your gross pay and is withheld on like other wages; the 2026 qualified-overtime deduction (up to $12,500, or $25,000 married filing jointly) is claimed at filing, not in withholding.",
  },
  {
    q: "Does Ceruv include state income tax?",
    a: "State tax is included for 20 states — California, North Carolina, Tennessee, South Carolina, Indiana, Ohio, Virginia, Michigan, Maryland, Missouri, Oklahoma, Texas, Florida, Illinois, Georgia, Colorado, Oregon, Minnesota, Pennsylvania and New Jersey — each has its own Ceruv state paycheck calculator. Texas, Florida and Tennessee have no state income tax on wages, so state tax is $0 there. Every other state, including New York (and New York City), Arizona, Idaho and Nevada, is not modelled yet — the calculator says so instead of guessing a number. Federal tax, Social Security and Medicare are always included.",
  },
  {
    q: "Do I need to create an account or sign up?",
    a: "No. Every calculation runs in your browser, nothing is uploaded, and there is no account or sign-up. Closing the page erases your inputs.",
  },
  {
    q: "How much tax is taken out of a $75,000 salary?",
    a: "On a $75,000 salary paid biweekly, federal income tax withholding is about $295.00 per paycheck, Social Security $178.85 and Medicare $41.83, for an estimated take-home pay of $2,368.94 per paycheck ($61,592.50 a year) before state tax and any 401(k). State tax is added on the state calculator pages for California, North Carolina, Tennessee, South Carolina, Indiana, Ohio, Virginia, Michigan, Maryland, Missouri, Oklahoma, Texas, Florida, Illinois, Georgia, Colorado, Oregon, Minnesota, Pennsylvania and New Jersey; Texas, Florida and Tennessee have no state income tax on wages, so state tax is $0 there. Your exact withholding depends on your W-4 and pay frequency.",
  },
  {
    q: "What is the 2026 standard deduction?",
    a: "For 2026 the standard deduction is $16,100 for single filers, $32,200 for married filing jointly, and $24,150 for head of household (IRS Rev. Proc. 2025-32). It reduces the income your federal tax is figured on — so a single filer earning $75,000 has $58,900 of taxable income before brackets apply. An extra $1,650 per spouse ($2,050 if unmarried) applies at age 65 or older or if blind.",
  },
  {
    q: "Why do my paychecks get bigger later in the year?",
    a: "In the US, Social Security tax (6.2%) applies only to the first $184,500 of wages in 2026. Once your year-to-date wages pass that cap, Social Security stops coming out and later paychecks are larger. Ceruv tells you which paycheck the cap is reached in, so the jump does not come as a surprise.",
  },
  {
    q: "Is my salary stored anywhere?",
    a: "No. Every calculation runs in your browser, nothing is uploaded, and there is no account or sign-up. Closing the page erases your inputs.",
  },
];

const WHY_FEATURES = [
  {
    title: "Verified Source Formulas",
    desc: "Always updated with current IRS and state tax tables.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="url(#ceruv-why-grad)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
        <path d="M12 2 4 5.5v5.6c0 5 3.4 8.6 8 10.4 4.6-1.8 8-5.4 8-10.4V5.5L12 2Z" />
        <path d="m8.5 12 2.5 2.5 4.5-5" />
      </svg>
    ),
  },
  {
    title: "100% Free & Unrestricted",
    desc: "No paywalls, no trial limits, no accounts.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="url(#ceruv-why-grad)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 6.5v11M15.5 8.8c-.7-1-2-1.5-3.5-1.5-1.9 0-3.3 1-3.3 2.4 0 3.2 7 1.6 7 4.3 0 1.4-1.5 2.4-3.7 2.4-1.6 0-3-.6-3.8-1.6" />
      </svg>
    ),
  },
  {
    title: "Private & Secure",
    desc: "No personal data stored or required.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="url(#ceruv-why-grad)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
        <rect x="4" y="10" width="16" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
        <circle cx="12" cy="15.5" r="1" fill="url(#ceruv-why-grad)" stroke="none" />
      </svg>
    ),
  },
];

export default function CalculatorsIndex() {
  return (
    <main className="min-h-[70vh] bg-[#f3f7fb] pb-16">
      <div className="mx-auto max-w-[1200px] px-5 md:px-8">
        <nav aria-label="Breadcrumb" className="pt-6 text-sm text-[var(--muted)]">
          <ol className="flex items-center gap-2">
            <li>
              <Link href="/" className="hover:text-[var(--brand-blue)]">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-semibold text-[var(--ink)]">
              Calculators
            </li>
          </ol>
        </nav>

        <div className="mt-8 text-center">
          <p className="pill-badge px-4 py-1.5 text-[11px] tracking-[.14em]">
            ✓&nbsp;100% FREE · VERIFIED FINANCIAL CALCULATORS · NO ACCOUNT REQUIRED
          </p>
          <h1 className="mt-5 text-4xl font-bold tracking-tight text-[var(--ink)] md:text-5xl">
            Financial &amp; Income Calculators
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg leading-8 text-[var(--muted)]">
            Instant, accurate, and completely free calculators updated for current tax schedules. No registration, no
            subscription, no personal data required.
          </p>
        </div>

        <CalculatorDirectory />

        {/* Instant PDF & Report Export */}
        <section aria-labelledby="export-banner-heading" className="card-white mt-14 flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between md:p-8">
          <div>
            <h2 id="export-banner-heading" className="text-xl font-bold tracking-tight text-[var(--ink)] md:text-2xl">
              Instant PDF &amp; Report Export
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-7 text-[var(--muted)]">
              Generate a detailed, itemized PDF breakdown of any calculation. Completely free, no email or sign-up
              needed.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              href="/#export"
              className="rounded-lg border border-[var(--line)] bg-white px-5 py-3 text-sm font-bold text-[var(--ink)] shadow-sm transition-colors hover:border-[var(--brand-blue)] hover:text-[var(--brand-blue)]"
            >
              View Sample Report
            </Link>
            <Link href="#directory" className="btn-gradient px-5 py-3 text-sm text-white">
              Explore Free Tools
            </Link>
          </div>
        </section>

        {/* Why Use Ceruv Calculators? */}
        <section aria-labelledby="why-heading" className="mt-14">
          <svg aria-hidden="true" width="0" height="0" className="absolute">
            <defs>
              <linearGradient id="ceruv-why-grad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
                <stop stopColor="#6366f1" />
                <stop offset="1" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
          </svg>
          <h2 id="why-heading" className="text-center text-2xl font-bold tracking-tight text-[var(--ink)] md:text-3xl">
            Why Use Ceruv Calculators?
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {WHY_FEATURES.map((f) => (
              <div key={f.title} className="card-white flex flex-col items-center p-7 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#eef2ff]">{f.icon}</span>
                <h3 className="mt-4 text-base font-bold text-[var(--ink)]">{f.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section aria-labelledby="directory-faq-heading" className="mt-14">
          <h2
            id="directory-faq-heading"
            className="text-center text-2xl font-bold tracking-tight text-[var(--ink)] md:text-3xl"
          >
            Calculators Frequently Asked Questions
          </h2>
          <FaqAccordion items={FAQS} />
        </section>

        <p className="mx-auto mt-12 max-w-3xl text-center text-sm leading-7 text-[var(--muted)]">
          Coverage: United States federal tax, Canada (federal + Ontario), the United Kingdom (PAYE 2026/27),
          Ireland, Australia, Singapore, Germany, France, the Netherlands, Italy, Spain, India, Japan, Brazil and
          Mexico — each on its own verified 2026 engine. Every country is implemented; no estimate is shown for a
          country whose engine is pending. Quebec is not supported yet. See the{" "}
          <Link href="/methodology" className="font-semibold text-[var(--ink)] underline underline-offset-2">
            methodology page
          </Link>{" "}
          for sources.
        </p>
      </div>
    </main>
  );
}
