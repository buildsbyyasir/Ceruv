import Link from "next/link";
import type { Metadata } from "next";
import { HeroPaycheckWidget } from "@/components/calculator/HeroPaycheckWidget";
import { BreakdownWidget } from "@/components/calculator/BreakdownWidget";
import { CalculatorSuite } from "@/components/CalculatorSuite";
import { CalculatorDirectory } from "@/components/CalculatorDirectory";

export const metadata: Metadata = {
  title: "Paycheck & Take-Home Pay Calculators — 2026 Rules",
  description:
    "Work out your take-home pay with verified 2026 tax rules: US paycheck calculator with federal withholding, Social Security and Medicare, plus 35 calculators for salary, hourly pay, overtime and state take-home pay. Free, no sign-up.",
};

const FAQS = [
  {
    q: "Is the number Ceruv shows the same as the number on my pay stub?",
    a: "Usually close, rarely identical. Your employer's payroll system applies your exact W-4, benefits, and state and local taxes; Ceruv estimates from the inputs you enter and the verified 2026 rules for your country. Treat the result as a planning estimate, then compare it with your actual pay stub — if they differ by more than a few dollars, check your W-4 and pre-tax deductions first.",
  },
  {
    q: "What is the difference between tax withholding and the tax I actually owe?",
    a: "Withholding is what your employer takes out of each paycheck, figured per pay period — in the US, with IRS Publication 15-T Worksheet 1A. The tax you owe is figured once a year from your total income, the 2026 brackets and your standard deduction ($16,100 single, $32,200 married filing jointly, $24,150 head of household). If withholding was higher than what you owe, you get a refund; if it was lower, you owe the difference at filing. Ceruv shows both numbers so you can see the gap.",
  },
  {
    q: "Why do my paychecks get bigger later in the year?",
    a: "In the US, Social Security tax (6.2%) applies only to the first $184,500 of wages in 2026. Once your year-to-date wages pass that cap, Social Security stops coming out and later paychecks are larger. Ceruv tells you which paycheck the cap is reached in, so the jump does not come as a surprise.",
  },
  {
    q: "Does Ceruv include state income tax?",
    a: "State tax is included for California, North Carolina, South Carolina, Indiana, Ohio, Virginia, Michigan, Maryland, Missouri and Oklahoma — each has its own Ceruv state paycheck calculator. The nine no-income-tax states (Alaska, Florida, Nevada, New Hampshire, South Dakota, Tennessee, Texas, Washington, Wyoming) are calculated at $0. Every other state, including New York, is not modelled yet — the calculator says so instead of guessing a number. Federal tax, Social Security and Medicare are always included.",
  },
  {
    q: "Is Quebec supported?",
    a: "Not yet. Quebec has its own tax system (Revenu Québec, QPP and QPIP) that is separate from the rest of Canada, and it is not modelled. The Canada calculator covers federal tax plus Ontario only.",
  },
  {
    q: "Is my salary stored anywhere?",
    a: "No. Every calculation runs in your browser, nothing is uploaded, and there is no account or sign-up. Closing the page erases your inputs.",
  },
];

const GUIDES = [
  {
    href: "/guides/understanding-paychecks",
    title: "Understanding Paychecks: A Guide to Deductions & Taxes",
    desc: "What every line on your pay stub means — gross pay, withholding, FICA and pre-tax deductions.",
  },
  {
    href: "/guides/gross-vs-net-pay",
    title: "Gross Pay vs Net Pay: What You Actually Keep",
    desc: "Why the salary on your offer letter is not the number your budget runs on — with a worked example.",
  },
  {
    href: "/guides/overtime-pay-rules",
    title: "Overtime Pay Rules: How to Calculate Extra Hours",
    desc: "Time-and-a-half, double time, the FLSA 40-hour week, and the 2026 overtime deduction at filing.",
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

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main>
        {/* 1. Hero — white, live calculator on the right */}
        <section className="bg-white" aria-labelledby="hero-heading">
          <div className="mx-auto grid max-w-[1240px] gap-10 px-5 pb-16 pt-12 md:grid-cols-[1.05fr_.95fr] md:items-center md:px-8 md:pb-20 md:pt-16">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white px-3 py-2 text-[10px] font-bold uppercase tracking-[.19em] text-[var(--ink-soft)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-blue)]" />
                100% Free · No sign-in required · Updated for 2026
              </p>
              <h1 id="hero-heading" className="mt-6 text-[clamp(2.6rem,5.5vw,4.2rem)] font-bold leading-[1.02] tracking-[-.04em]">
                Know Exactly What You Take Home.
              </h1>
              <p className="mt-5 max-w-[540px] text-base leading-8 text-[var(--muted)] md:text-lg">
                Instant, accurate paycheck and tax calculations. No account, no sign-up, and no fees — free tools
                built on verified 2026 tax rules, with every deduction shown line by line.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/calculators/paycheck"
                  className="rounded-full bg-[var(--brand-blue)] px-6 py-4 text-sm font-bold text-white transition-colors hover:bg-[#1d4ed8]"
                >
                  Calculate My Pay →
                </Link>
                <Link
                  href="/calculators"
                  className="rounded-full border border-[var(--line)] bg-white px-6 py-4 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-[var(--brand-blue)] hover:text-[var(--brand-blue)]"
                >
                  Explore 35 Free Calculators
                </Link>
              </div>
              <p className="mt-6 text-xs leading-5 text-[var(--muted)]">
                ✓ Verified against official 2026 tax data · ✓ Instant calculation · ✓ No account needed
              </p>
            </div>
            <HeroPaycheckWidget />
          </div>
        </section>

        {/* 2. Full suite of calculators — filterable */}
        <section id="suite" className="border-t border-[var(--line)] bg-[#fafbfc]" aria-labelledby="suite-heading">
          <div className="mx-auto max-w-[1240px] px-5 py-14 md:px-8 md:py-20">
            <div className="text-center">
              <h2 id="suite-heading" className="text-3xl font-bold tracking-[-.04em] md:text-4xl">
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

        {/* 3. Interactive paycheck breakdown */}
        <section className="bg-white" aria-labelledby="breakdown-heading">
          <div className="mx-auto max-w-[1240px] px-5 py-14 md:px-8 md:py-20">
            <BreakdownWidget />
          </div>
        </section>

        {/* 4. How Ceruv works */}
        <section id="how-it-works" className="border-y border-[var(--line)] bg-[var(--surface)]" aria-labelledby="how-heading">
          <div className="mx-auto max-w-[1240px] px-5 py-14 md:px-8 md:py-20">
            <div className="text-center">
              <h2 id="how-heading" className="text-3xl font-bold tracking-[-.04em] md:text-4xl">How Ceruv Works</h2>
              <p className="mx-auto mt-3 max-w-[560px] text-base leading-7 text-[var(--muted)]">
                Three simple steps to calculate your earnings with zero registration.
              </p>
            </div>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {[
                { n: "01", title: "Enter Your Pay Details", desc: "Input your salary, frequency, and tax status. No personal info required." },
                { n: "02", title: "Choose Tax, Deductions, Overtime", desc: "Adjust tax, deductions, overtime hours, and state withholding." },
                { n: "03", title: "See Your Verified Take-Home", desc: "View an instant, itemized breakdown verified by 2026 tax standards." },
              ].map((s) => (
                <article key={s.n} className="rounded-[20px] border border-[var(--line)] bg-white p-6 md:p-7">
                  <span className="text-2xl font-bold text-[var(--brand-blue)]">{s.n}</span>
                  <h3 className="mt-3 text-lg font-bold">{s.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{s.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Why financial users choose Ceruv */}
        <section className="bg-white" aria-labelledby="why-heading">
          <div className="mx-auto max-w-[1240px] px-5 py-14 md:px-8 md:py-20">
            <h2 id="why-heading" className="text-center text-3xl font-bold tracking-[-.04em] md:text-4xl">
              Why Financial Users Choose Ceruv
            </h2>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { title: "100% Free Always", desc: "No paywalls, no trial periods, completely open." },
                { title: "No Sign-In Required", desc: "Instant access, no account or personal data needed." },
                { title: "Verified Source Accuracy", desc: "Calculations based on official 2026 tax formulas." },
                { title: "Comprehensive Breakdowns", desc: "Clear splits for federal, state, and payroll deductions." },
                { title: "Fast & Responsive Tools", desc: "Instant results on desktop, tablet, and mobile." },
                { title: "Educational Financial Guides", desc: "Free access to payroll, overtime, and tax guides." },
              ].map((f) => (
                <article key={f.title} className="rounded-[20px] border border-[var(--line)] bg-white p-6">
                  <h3 className="text-base font-bold">{f.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{f.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Guides & educational resources */}
        <section id="guides" className="border-t border-[var(--line)] bg-[#fafbfc]" aria-labelledby="guides-heading">
          <div className="mx-auto max-w-[1240px] px-5 py-14 md:px-8 md:py-20">
            <h2 id="guides-heading" className="text-center text-3xl font-bold tracking-[-.04em] md:text-4xl">
              Guides &amp; Educational Resources
            </h2>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {GUIDES.map((g) => (
                <article key={g.href} className="flex flex-col rounded-[20px] border border-[var(--line)] bg-white p-6">
                  <p className="text-[10px] font-black uppercase tracking-[.18em] text-[var(--brand-blue)]">Guide</p>
                  <h3 className="mt-3 text-lg font-bold leading-7">
                    <Link href={g.href} className="hover:text-[var(--brand-blue)]">
                      {g.title}
                    </Link>
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-[var(--muted)]">{g.desc}</p>
                  <Link href={g.href} className="mt-4 text-sm font-bold text-[var(--brand-blue)]">
                    Read the guide →
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Full directory — all 35 calculators */}
        <section id="calculators" className="mx-auto max-w-[1240px] px-5 py-14 md:px-8 md:py-20" aria-labelledby="directory-heading">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[.22em] text-[var(--clay)]">
                The calculator desk / 35 tools
              </p>
              <h2 id="directory-heading" className="mt-4 max-w-[600px] text-4xl font-semibold leading-[1.04] tracking-[-.055em] md:text-5xl">
                The right number starts with the right question.
              </h2>
            </div>
            <p className="max-w-[330px] text-sm leading-7 text-[var(--muted)]">
              Choose a tool for the pay question in front of you. Each one keeps the inputs and assumptions easy to
              follow — and each country runs on its own verified engine.
            </p>
          </div>
          <CalculatorDirectory />
        </section>

        {/* FAQ — corrected state-tax wording kept */}
        <section id="faq" className="border-t border-[var(--line)] bg-[var(--surface)]" aria-labelledby="faq-heading">
          <div className="mx-auto max-w-[1240px] px-5 py-16 md:px-8 md:py-20">
            <p className="text-[10px] font-black uppercase tracking-[.22em] text-[var(--clay)]">FAQ</p>
            <h2 id="faq-heading" className="mt-4 text-3xl font-semibold tracking-[-.04em] md:text-4xl">
              Frequently asked questions
            </h2>
            <div className="mt-10 grid gap-8 md:grid-cols-2">
              {FAQS.map((f) => (
                <article key={f.q} className="rounded-[22px] border border-[var(--line)] bg-white p-6 md:p-7">
                  <h3 className="text-base font-bold leading-6">{f.q}</h3>
                  <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{f.a}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
