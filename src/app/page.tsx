import Link from "next/link";
import type { Metadata } from "next";
import PaycheckCalculator from "./calculators/paycheck/PaycheckCalculator";
import { CalculatorDirectory } from "@/components/CalculatorDirectory";

export const metadata: Metadata = {
  title: "Paycheck & Take-Home Pay Calculators — 2026 Rules",
  description:
    "Work out your take-home pay with verified 2026 tax rules: US paycheck calculator with federal withholding, Social Security and Medicare, plus take-home pay calculators for Canada, UK, Ireland, Australia, Germany, France, India, Japan, Brazil, Mexico and more. Free, no sign-up.",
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
        {/* Hero */}
        <section className="relative overflow-hidden bg-[var(--ink)] text-white">
          <div
            className="pointer-events-none absolute inset-0 opacity-[.07]"
            aria-hidden="true"
            style={{
              backgroundImage:
                "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
              backgroundSize: "72px 72px",
            }}
          />
          <div className="relative mx-auto max-w-[1240px] px-5 pb-14 pt-16 md:px-8 md:pb-20 md:pt-24">
            <div className="max-w-[760px]">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-2 text-[10px] font-bold uppercase tracking-[.19em] text-white/65">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--green)]" />
                2026 rules · Verified against official sources
              </p>
              <h1 className="mt-7 text-[clamp(3rem,7vw,5.4rem)] font-semibold leading-[.98] tracking-[-.075em]">
                Know what your <span className="text-[var(--green)]">work</span> is worth.
              </h1>
              <p className="mt-7 max-w-[560px] text-base leading-8 text-white/65 md:text-lg">
                Work out your take-home pay — for real. Enter your salary and see federal withholding, Social Security
                and Medicare broken down line by line, from rules verified against the IRS, CRA, HMRC and other
                official sources. Free, no sign-up, and your numbers never leave your browser.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link
                  href="/calculators/paycheck"
                  className="rounded-full bg-[var(--green)] px-6 py-4 text-sm font-bold text-[var(--ink)]"
                >
                  Calculate your paycheck ↗
                </Link>
                <a
                  href="#calculators"
                  className="rounded-full border border-white/20 px-6 py-4 text-sm font-semibold text-white/85 hover:bg-white/10"
                >
                  Explore all 35 calculators
                </a>
              </div>
              <div className="mt-12 flex flex-wrap gap-x-7 gap-y-3 border-t border-white/15 pt-6 text-[11px] font-medium text-white/45">
                <span>01 / Straightforward inputs</span>
                <span>02 / Transparent assumptions</span>
                <span>03 / No inflated promises</span>
                <span>04 / Free · No sign-up</span>
              </div>
            </div>
          </div>
        </section>

        {/* Live calculator */}
        <section className="bg-[var(--paper)]" aria-labelledby="try-it-heading">
          <div className="mx-auto max-w-[1240px] px-5 py-14 md:px-8 md:py-20">
            <div className="max-w-[1240px]">
              <p className="text-[10px] font-black uppercase tracking-[.22em] text-[var(--clay)]">
                Try it now · US paycheck calculator
              </p>
              <h2 id="try-it-heading" className="mt-4 max-w-[640px] text-4xl font-semibold leading-[1.04] tracking-[-.055em] md:text-5xl">
                Your paycheck, decoded in seconds.
              </h2>
              <p className="mt-4 max-w-[560px] text-base leading-7 text-[var(--muted)]">
                Change the salary and watch the result move. This is the real calculator — the same 2026 federal
                engine as the full page, with withholding, Social Security and Medicare shown separately.
              </p>
            </div>
            <div className="mt-10 rounded-[26px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[0_18px_45px_rgba(23,35,31,.06)] md:p-8">
              <PaycheckCalculator embedded />
            </div>
          </div>
        </section>

        {/* Calculator directory */}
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

        {/* How it works */}
        <section id="how-it-works" className="border-y border-[var(--line)] bg-[var(--surface)]" aria-labelledby="how-heading">
          <div className="mx-auto grid max-w-[1240px] gap-6 px-5 py-12 md:grid-cols-3 md:px-8 md:py-16">
            <div className="md:col-span-3">
              <p className="text-[10px] font-black uppercase tracking-[.22em] text-[var(--clay)]">How it works</p>
              <h2 id="how-heading" className="mt-3 text-3xl font-semibold tracking-[-.04em] md:text-4xl">
                Three steps, no guesswork.
              </h2>
            </div>
            {[
              { n: "01", title: "Start with your numbers", desc: "Only the inputs the calculation needs — salary, pay frequency, filing status. Nothing else is collected." },
              { n: "02", title: "See the calculation clearly", desc: "Every deduction is shown on its own line, with the rule and the official source behind it." },
              { n: "03", title: "Make a better comparison", desc: "Use consistent, verified figures to compare offers, raises, hours — or a move to another country." },
            ].map((s) => (
              <div key={s.n} className="flex items-start gap-4">
                <span className="text-2xl font-semibold text-[var(--clay)]">{s.n}</span>
                <div>
                  <h3 className="text-base font-bold">{s.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-[var(--muted)]">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* The Ceruv standard */}
        <section className="bg-[var(--mint)]" aria-labelledby="standard-heading">
          <div className="mx-auto grid max-w-[1240px] gap-8 px-5 py-16 md:grid-cols-[.8fr_1.2fr] md:px-8 md:py-20">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[.22em] text-[var(--clay)]">The Ceruv standard</p>
              <h2 id="standard-heading" className="mt-4 text-3xl font-semibold leading-tight tracking-[-.05em] md:text-4xl">
                Clarity is part of the calculation.
              </h2>
            </div>
            <div className="max-w-2xl">
              <p className="text-base leading-8 text-[var(--ink-soft)]">
                A useful number should come with context. Ceruv separates gross-pay arithmetic from tax estimates,
                makes assumptions visible and avoids presenting an estimate as a guaranteed take-home amount.
              </p>
              <p className="mt-5 text-sm leading-7 text-[var(--muted)]">
                Every country runs on a versioned rule dataset — <strong>us-2026.1</strong>,{" "}
                <strong>ca-2026.1</strong>, <strong>gb-2026.1</strong> and twelve more — each checked against the
                official source and tested against worked examples before it ships. When a rule is not verified, the
                calculator says so instead of guessing: Quebec is not supported, most US states are not modelled
                yet, and every limitation is listed on the{" "}
                <Link href="/methodology" className="font-semibold text-[var(--ink)] underline underline-offset-2">
                  methodology page
                </Link>
                .
              </p>
              <p className="mt-5 text-sm leading-7 text-[var(--muted)]">
                Withholding is also not the same as the tax you owe. The paycheck calculator shows both — what is
                withheld per paycheck and your estimated annual liability — so a refund or a balance due at filing
                does not come as a surprise.
              </p>
            </div>
          </div>
        </section>

        {/* Explainer — useful content */}
        <section className="mx-auto max-w-[1240px] px-5 py-16 md:px-8 md:py-20" aria-labelledby="understanding-heading">
          <p className="text-[10px] font-black uppercase tracking-[.22em] text-[var(--clay)]">Understanding your pay</p>
          <h2 id="understanding-heading" className="mt-4 max-w-[640px] text-3xl font-semibold leading-tight tracking-[-.04em] md:text-4xl">
            Take-home pay, in plain language.
          </h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            <article>
              <h3 className="text-lg font-bold">What is take-home pay?</h3>
              <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                Take-home pay is what lands in your bank account after tax withholding, Social Security, Medicare and
                any pre-tax deductions such as a 401(k). Gross pay is the headline number on your offer letter;
                take-home pay is the number your budget actually runs on. Use the{" "}
                <Link href="/calculators/paycheck" className="font-semibold text-[var(--ink)] underline underline-offset-2">
                  paycheck calculator
                </Link>{" "}
                to see the gap for your own salary.
              </p>
            </article>
            <article>
              <h3 className="text-lg font-bold">Withholding is not your tax bill</h3>
              <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                Your employer withholds tax from every paycheck using a per-period formula. Your real tax bill is
                figured once a year from your total income and the tax brackets. The two numbers are related but
                rarely equal — which is why a refund or a balance due shows up at filing time. Ceruv shows both, so
                you can plan for either outcome instead of discovering it in April.
              </p>
            </article>
            <article>
              <h3 className="text-lg font-bold">Why one paycheck differs from the next</h3>
              <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                Paychecks change during the year: Social Security stops once wages pass $184,500, bonuses are
                withheld at a flat 22% in the US, and overtime adds pay that is taxed like any other income. If you
                work extra hours, the{" "}
                <Link href="/calculators/overtime" className="font-semibold text-[var(--ink)] underline underline-offset-2">
                  overtime calculator
                </Link>{" "}
                shows what those hours are actually worth — and the{" "}
                <Link href="/calculators/bonus" className="font-semibold text-[var(--ink)] underline underline-offset-2">
                  bonus calculator
                </Link>{" "}
                explains why a bonus feels smaller than expected.
              </p>
            </article>
          </div>
        </section>

        {/* FAQ */}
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

        {/* CTA band */}
        <section className="bg-[var(--ink)] text-white" aria-labelledby="cta-heading">
          <div className="mx-auto flex max-w-[1240px] flex-col items-start justify-between gap-6 px-5 py-14 md:flex-row md:items-center md:px-8">
            <div>
              <h2 id="cta-heading" className="text-3xl font-semibold tracking-[-.04em] md:text-4xl">
                Start with your paycheck.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-white/60">
                One salary, one minute, one clear number — with every deduction explained. Free, no sign-up.
              </p>
            </div>
            <Link
              href="/calculators/paycheck"
              className="shrink-0 rounded-full bg-[var(--green)] px-7 py-4 text-sm font-bold text-[var(--ink)]"
            >
              Calculate your paycheck ↗
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
