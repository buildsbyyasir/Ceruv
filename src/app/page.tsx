import Link from "next/link";
import type { Metadata } from "next";
import { HeroPaycheckWidget } from "@/components/calculator/HeroPaycheckWidget";
import { CalculatorSuite } from "@/components/CalculatorSuite";
import { JobCompareWidget } from "@/components/calculator/JobCompareWidget";
import { TaxBracketsSection } from "@/components/calculator/TaxBracketsSection";
import { ExportReportsSection } from "@/components/calculator/ExportReportsSection";
import { StateInsightsSection } from "@/components/calculator/StateInsightsSection";
import { FaqAccordion } from "@/components/calculator/FaqAccordion";

export const metadata: Metadata = {
  title: "Paycheck & Take-Home Pay Calculators — 2026 Rules",
  description:
    "Work out your take-home pay with verified 2026 tax rules: US paycheck calculator with federal withholding, Social Security and Medicare, plus 44 calculators for salary, hourly pay, overtime and state take-home pay. Free, no sign-up.",
  alternates: { canonical: "https://ceruv.com/" },
};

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
    a: "State tax is included for California, North Carolina, South Carolina, Indiana, Ohio, Virginia, Michigan, Maryland, Missouri and Oklahoma — each has its own Ceruv state paycheck calculator. The nine no-income-tax states (Alaska, Florida, Nevada, New Hampshire, South Dakota, Tennessee, Texas, Washington, Wyoming) are calculated at $0. Every other state, including New York, is not modelled yet — the calculator says so instead of guessing a number. Federal tax, Social Security and Medicare are always included.",
  },
  {
    q: "Do I need to create an account or sign up?",
    a: "No. Every calculation runs in your browser, nothing is uploaded, and there is no account or sign-up. Closing the page erases your inputs.",
  },
  {
    q: "How much tax is taken out of a $75,000 salary?",
    a: "On a $75,000 salary paid biweekly, federal income tax withholding is about $295.00 per paycheck, Social Security $178.85 and Medicare $41.83, for an estimated take-home pay of $2,368.94 per paycheck ($61,592.50 a year) before state tax and any 401(k). State tax is added on the state calculator pages for California, North Carolina, South Carolina, Indiana, Ohio, Virginia, Michigan, Maryland, Missouri and Oklahoma; the nine no-income-tax states are $0. Your exact withholding depends on your W-4 and pay frequency.",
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

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://ceruv.com/#website",
      url: "https://ceruv.com/",
      name: "Ceruv",
      description:
        "Paycheck and take-home pay calculators built on versioned 2026 tax rules with named official sources.",
      inLanguage: "en-US",
    },
    {
      "@type": "FAQPage",
      "@id": "https://ceruv.com/#faq",
      mainEntity: FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

/**
 * Homepage — exactly seven content sections, in order:
 * 1. Hero · 2. Full suite · 3. Compare job offers · 4. 2026 federal tax
 * brackets · 5. Download & export reports · 6. State-specific insights ·
 * 7. FAQ. (Nav + footer are site chrome, not content sections.)
 */
export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main>
        {/* 1. Hero — white, live calculator on the right */}
        <section className="bg-white" aria-labelledby="hero-heading">
          <div className="mx-auto grid max-w-[1200px] gap-10 px-5 pb-12 pt-10 md:grid-cols-[1.05fr_.95fr] md:items-center md:px-8 md:pb-16 md:pt-14">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white px-3 py-2 text-[10px] font-bold uppercase tracking-[.19em] text-[var(--ink-soft)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-blue)]" />
                100% Free · No sign-up required · Updated for 2026
              </p>
              <h1 id="hero-heading" className="mt-6 text-[clamp(2.25rem,4vw,3.4rem)] font-bold leading-[1.02] tracking-[-.04em]">
                Know Exactly What You Take Home.
              </h1>
              <p className="mt-5 max-w-[540px] text-base leading-8 text-[var(--muted)] md:text-lg">
                Instant, accurate paycheck and tax calculations. No account, no sign-up, and no fees — just free,
                source-verified financial tools.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/calculators/paycheck"
                  className="rounded-full bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] px-6 py-3.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(79,70,229,.35)] transition-opacity hover:opacity-90"
                >
                  Calculate My Pay Now →
                </Link>
                <Link
                  href="/calculators"
                  className="rounded-full border border-[var(--line)] bg-white px-6 py-3.5 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-[var(--brand-blue)] hover:text-[var(--brand-blue)]"
                >
                  Explore 8 Free Calculators
                </Link>
              </div>
              <p className="mt-6 text-xs leading-5 text-[var(--muted)]">
                ✓ Verified by Official 2026 Tax Data · ✓ Instant Calculation · ✓ No Account Needed
              </p>
            </div>
            <HeroPaycheckWidget />
          </div>
        </section>

        {/* 2. Full suite of calculators — filterable */}
        <section id="suite" className="border-t border-[var(--line)] bg-[#f9fbfc]" aria-labelledby="suite-heading">
          <div className="mx-auto max-w-[1200px] px-5 py-12 md:px-8 md:py-16">
            <div className="text-center">
              <h2 id="suite-heading" className="text-[1.9rem] font-bold tracking-[-.03em] md:text-[2.1rem]">
                Explore Our Full Suite of Financial Calculators
              </h2>
              <p className="mx-auto mt-4 max-w-[620px] text-base leading-7 text-[var(--muted)]">
                Instant, accurate, and 100% free calculators verified for 2026 tax standards. No sign-up, no
                registration, no hidden fees.
              </p>
            </div>
            <CalculatorSuite />
          </div>
        </section>

        {/* 3. Compare job offers & pay scenarios */}
        <section id="compare" className="border-t border-[var(--line)] bg-white" aria-labelledby="compare-heading">
          <div className="mx-auto max-w-[1200px] px-5 py-12 md:px-8 md:py-16">
            <div className="text-center">
              <p className="text-[10px] font-black uppercase tracking-[.22em] text-[var(--brand-blue)]">
                Free comparison tool · No account needed
              </p>
              <h2 id="compare-heading" className="mt-4 text-[1.9rem] font-bold tracking-[-.03em] md:text-[2.1rem]">
                Compare Job Offers &amp; Pay Scenarios
              </h2>
              <p className="mx-auto mt-4 max-w-[620px] text-base leading-7 text-[var(--muted)]">
                Compare two job offers, salary vs. hourly rates, or the impact of a raise side-by-side in real time.
              </p>
            </div>
            <div className="mt-10">
              <JobCompareWidget />
            </div>
            <div className="mt-6 text-center">
              <a
                href="#job-compare"
                className="inline-block rounded-full bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] px-6 py-3.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(79,70,229,.35)] transition-opacity hover:opacity-90"
              >
                Compare Your Offers Now →
              </a>
            </div>
          </div>
        </section>

        {/* 4. 2026 federal income tax brackets */}
        <section id="tax-brackets" className="border-t border-[var(--line)] bg-[#f9fbfc]" aria-labelledby="brackets-heading">
          <div className="mx-auto max-w-[1200px] px-5 py-12 md:px-8 md:py-16">
            <div className="text-center">
              <p className="text-[10px] font-black uppercase tracking-[.22em] text-[var(--brand-blue)]">
                Live tax brackets &amp; rates lookup
              </p>
              <h2 id="brackets-heading" className="mt-4 text-[1.9rem] font-bold tracking-[-.03em] md:text-[2.1rem]">
                2026 Federal Income Tax Brackets
              </h2>
              <p className="mx-auto mt-4 max-w-[620px] text-base leading-7 text-[var(--muted)]">
                Quick-reference marginal tax rates used in our calculations. Verified official tax schedules.
              </p>
            </div>
            <div className="mt-10">
              <TaxBracketsSection />
            </div>
          </div>
        </section>

        {/* 5. Download & export your calculation reports */}
        <section id="export" className="border-t border-[var(--line)] bg-white" aria-labelledby="export-heading">
          <div className="mx-auto max-w-[1200px] px-5 py-12 md:px-8 md:py-16">
            <ExportReportsSection />
          </div>
        </section>

        {/* 6. State-specific tax & payroll insights */}
        <section id="states" className="border-t border-[var(--line)] bg-[#f9fbfc]" aria-labelledby="states-heading">
          <div className="mx-auto max-w-[1200px] px-5 py-12 md:px-8 md:py-16">
            <StateInsightsSection />
          </div>
        </section>

        {/* 7. Frequently asked questions */}
        <section id="faq" className="border-t border-[var(--line)] bg-[#f9fbfc]" aria-labelledby="faq-heading">
          <div className="mx-auto max-w-[1200px] px-5 py-14 md:px-8 md:py-16">
            <p className="text-center text-[10px] font-black uppercase tracking-[.22em] text-[var(--brand-blue)]">
              Frequently asked questions (FAQ)
            </p>
            <h2 id="faq-heading" className="mt-4 text-center text-[1.9rem] font-semibold tracking-[-.03em] md:text-[2.1rem]">
              Frequently Asked Questions
            </h2>
            <p className="mx-auto mt-3 max-w-[560px] text-center text-base leading-7 text-[var(--muted)]">
              Clear, simple answers to common paycheck and tax questions.
            </p>
            <FaqAccordion items={FAQS} />
          </div>
        </section>
      </main>
    </>
  );
}
