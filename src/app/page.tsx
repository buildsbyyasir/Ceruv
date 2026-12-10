import Link from "next/link";
import type { Metadata } from "next";
import { CalculatorDirectory } from "@/components/CalculatorDirectory";
import { CountryHeroCalculator } from "@/components/CountryHeroCalculator";
import { getCountry } from "@/lib/geo-server";
import type { CountryInfo } from "@/lib/geo";

export async function generateMetadata(): Promise<Metadata> {
  const { info: country } = await getCountry();
  return {
    title: `${country.calculatorName} — Take-Home Pay 2026 | Ceruv`,
    description: `Work out your ${country.name.toLowerCase()} take-home pay with verified 2026 tax rules. Free, no sign-up, and your numbers never leave your browser.`,
    alternates: { canonical: "https://ceruv.com/", languages: { "x-default": "https://ceruv.com/" } },
  };
}

const FAQS = [
  {
    q: "Is the number Ceruv shows the same as the number on my pay stub?",
    a: "Usually close, rarely identical. Your employer's payroll system applies your exact tax elections, benefits and regional taxes; Ceruv estimates from the inputs you enter and the verified 2026 rules for your country. Treat the result as a planning estimate, then compare it with your actual pay stub — if they differ by more than a small amount, check your tax elections and pre-tax deductions first.",
  },
  {
    q: "What is the difference between tax withholding and the tax I actually owe?",
    a: "Withholding is what your employer takes out of each paycheck, figured per pay period. The tax you owe is figured once a year from your total income and the tax brackets. The two numbers are related but rarely equal — which is why a refund or a balance due shows up at filing time. Where they differ, your calculator shows both, so you can plan for either outcome.",
  },
  {
    q: "Why do my paychecks get bigger later in the year?",
    a: "Some deductions stop once your pay passes an annual cap or threshold, so later paychecks can be larger. Your calculator tells you when that happens, so the jump does not come as a surprise.",
  },
  {
    q: "Does Ceruv include regional or state tax?",
    a: "It depends on the country. The calculator covers the regions listed on its own page and says clearly when a region is not implemented yet, instead of guessing a number.",
  },
  {
    q: "Is my salary stored anywhere?",
    a: "No. Every calculation runs in your browser, nothing is uploaded, and there is no account or sign-up. Closing the page erases your inputs.",
  },
];

function HeroHeadline({ country }: { country: CountryInfo }) {
  return (
    <h1 className="mt-7 text-[clamp(2.9rem,6.5vw,4.8rem)] font-semibold leading-[1.02] tracking-[-.06em] text-[var(--ink)]">
      {country.heroSegments.map((s, i) =>
        s.a ? (
          <span key={i} className="text-[var(--clay)]">
            {s.t}
          </span>
        ) : (
          <span key={i}>{s.t}</span>
        ),
      )}
    </h1>
  );
}

export default async function Home() {
  const { info: country, isFallback } = await getCountry();
  const isUS = country.code === "US";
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

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main className="bg-white">
        {/* Hero — white, calculator first */}
        <section className="border-b border-[var(--line)]">
          <div className="mx-auto grid max-w-[1240px] gap-12 px-5 py-14 md:grid-cols-[1fr_1.05fr] md:items-start md:px-8 md:py-20">
            <div className="pt-2">
              <p className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white px-3 py-2 text-[10px] font-bold uppercase tracking-[.19em] text-[var(--muted)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--green)]" />
                2026 rules · Verified against official sources
              </p>
              <HeroHeadline country={country} />
              <p className="mt-6 max-w-[520px] text-base leading-8 text-[var(--muted)] md:text-lg">{country.heroSub}</p>
              {isFallback && (
                <p className="mt-5 max-w-[520px] rounded-2xl border border-[var(--line)] bg-[#fafaf7] p-4 text-sm leading-6 text-[var(--ink-soft)]">
                  We couldn&apos;t detect your location, so we&apos;re showing the United States calculator as the
                  default. Pick your country from the menu above to switch.
                </p>
              )}
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href={country.href}
                  className="rounded-full bg-[var(--green)] px-6 py-4 text-sm font-bold text-[var(--ink)] shadow-sm transition-transform hover:-translate-y-0.5"
                >
                  {country.ctaLabel}
                </Link>
                <a
                  href="#calculators"
                  className="rounded-full border border-[var(--line)] bg-white px-6 py-4 text-sm font-semibold text-[var(--ink)] hover:border-[var(--ink)]"
                >
                  Explore calculators
                </a>
              </div>
              <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 border-t border-[var(--line)] pt-6 text-[11px] font-medium text-[var(--muted)]">
                <span>01 / Straightforward inputs</span>
                <span>02 / Transparent assumptions</span>
                <span>03 / No inflated promises</span>
                <span>04 / Free · No sign-up</span>
              </div>
            </div>
            <div className="rounded-[26px] border border-[var(--line)] bg-white p-5 shadow-[0_24px_60px_rgba(23,35,31,.08)] md:p-7">
              <p className="text-[10px] font-black uppercase tracking-[.22em] text-[var(--clay)]">{country.tryItLabel}</p>
              <CountryHeroCalculator countryCode={country.code} />
            </div>
          </div>
        </section>

        {/* Calculator directory — scoped to the visitor's country */}
        <section id="calculators" className="mx-auto max-w-[1240px] px-5 py-14 md:px-8 md:py-20" aria-labelledby="directory-heading">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[.22em] text-[var(--clay)]">
                {isUS ? "The calculator desk / 6 tools" : `Take-home pay · ${country.name}`}
              </p>
              <h2 id="directory-heading" className="mt-4 max-w-[600px] text-4xl font-semibold leading-[1.04] tracking-[-.055em] md:text-5xl">
                The right number starts with the right question.
              </h2>
            </div>
            <p className="max-w-[330px] text-sm leading-7 text-[var(--muted)]">
              Choose a tool for the pay question in front of you. Each one keeps the inputs and assumptions easy to
              follow.
            </p>
          </div>
          <CalculatorDirectory countryCode={country.code} />
        </section>

        {/* How it works */}
        <section id="how-it-works" className="border-y border-[var(--line)] bg-[#fafaf7]" aria-labelledby="how-heading">
          <div className="mx-auto grid max-w-[1240px] gap-6 px-5 py-12 md:grid-cols-3 md:px-8 md:py-16">
            <div className="md:col-span-3">
              <p className="text-[10px] font-black uppercase tracking-[.22em] text-[var(--clay)]">How it works</p>
              <h2 id="how-heading" className="mt-3 text-3xl font-semibold tracking-[-.04em] md:text-4xl">
                Three steps, no guesswork.
              </h2>
            </div>
            {[
              { n: "01", title: "Start with your numbers", desc: "Only the inputs the calculation needs — your pay, how often you're paid, and your local details. Nothing else is collected." },
              { n: "02", title: "See the calculation clearly", desc: "Every deduction is shown on its own line, with the rule and the official source behind it." },
              { n: "03", title: "Make a better comparison", desc: "Use consistent, verified figures to compare offers, raises and hours." },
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
        <section className="mx-auto max-w-[1240px] px-5 py-16 md:px-8 md:py-20" aria-labelledby="standard-heading">
          <div className="grid gap-8 md:grid-cols-[.8fr_1.2fr]">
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
                Every result runs on a versioned rule dataset, checked against the official source and tested against
                worked examples before it ships. When a rule is not verified, the calculator says so instead of
                guessing — and every limitation is listed on the{" "}
                <Link href="/methodology" className="font-semibold text-[var(--ink)] underline underline-offset-2">
                  methodology page
                </Link>
                .
              </p>
              <p className="mt-5 text-sm leading-7 text-[var(--muted)]">
                Withholding is also not the same as the tax you owe. The calculator shows both — what is withheld
                per paycheck and your estimated annual liability — so a refund or a balance due at filing does not
                come as a surprise.
              </p>
            </div>
          </div>
        </section>

        {/* Explainer — useful content */}
        <section className="border-t border-[var(--line)] bg-[#fafaf7]" aria-labelledby="understanding-heading">
          <div className="mx-auto max-w-[1240px] px-5 py-16 md:px-8 md:py-20">
            <p className="text-[10px] font-black uppercase tracking-[.22em] text-[var(--clay)]">Understanding your pay</p>
            <h2 id="understanding-heading" className="mt-4 max-w-[640px] text-3xl font-semibold leading-tight tracking-[-.04em] md:text-4xl">
              Take-home pay, in plain language.
            </h2>
            <div className="mt-10 grid gap-8 md:grid-cols-3">
              <article className="rounded-[22px] border border-[var(--line)] bg-white p-6 md:p-7">
                <h3 className="text-lg font-bold">What is take-home pay?</h3>
                <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                  Take-home pay is what lands in your bank account after tax withholding and the deductions your
                  country requires, such as social insurance. Gross pay is the headline number on your offer letter;
                  take-home pay is the number your budget actually runs on. Use the{" "}
                  <Link href={country.href} className="font-semibold text-[var(--ink)] underline underline-offset-2">
                    {country.calculatorName}
                  </Link>{" "}
                  to see the gap for your own salary.
                </p>
              </article>
              <article className="rounded-[22px] border border-[var(--line)] bg-white p-6 md:p-7">
                <h3 className="text-lg font-bold">Withholding is not your tax bill</h3>
                <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                  Your employer withholds tax from every paycheck using a per-period formula. Your real tax bill is
                  figured once a year from your total income and the tax brackets. The two numbers are related but
                  rarely equal — which is why a refund or a balance due shows up at filing time. Ceruv shows both
                  where they differ, so you can plan for either outcome instead of discovering it at filing.
                </p>
              </article>
              <article className="rounded-[22px] border border-[var(--line)] bg-white p-6 md:p-7">
                <h3 className="text-lg font-bold">Why one paycheck differs from the next</h3>
                <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                  Paychecks change during the year: some deductions stop once you pass an annual cap, bonuses are
                  withheld differently from regular pay, and overtime adds pay that is taxed like any other income.
                  {isUS ? (
                    <>
                      {" "}
                      If you work extra hours, the{" "}
                      <Link href="/calculators/overtime" className="font-semibold text-[var(--ink)] underline underline-offset-2">
                        overtime calculator
                      </Link>{" "}
                      shows what those hours are actually worth — and the{" "}
                      <Link href="/calculators/bonus" className="font-semibold text-[var(--ink)] underline underline-offset-2">
                        bonus calculator
                      </Link>{" "}
                      explains why a bonus feels smaller than expected.
                    </>
                  ) : (
                    <>
                      {" "}
                      Run your salary through the{" "}
                      <Link href={country.href} className="font-semibold text-[var(--ink)] underline underline-offset-2">
                        {country.calculatorName}
                      </Link>{" "}
                      to see exactly how each payday is worked out.
                    </>
                  )}
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="border-t border-[var(--line)]" aria-labelledby="faq-heading">
          <div className="mx-auto max-w-[1240px] px-5 py-16 md:px-8 md:py-20">
            <p className="text-[10px] font-black uppercase tracking-[.22em] text-[var(--clay)]">FAQ</p>
            <h2 id="faq-heading" className="mt-4 text-3xl font-semibold tracking-[-.04em] md:text-4xl">
              Frequently asked questions
            </h2>
            <div className="mt-10 grid gap-6 md:grid-cols-2">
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
        <section className="border-t border-[var(--line)] bg-[var(--mint)]" aria-labelledby="cta-heading">
          <div className="mx-auto flex max-w-[1240px] flex-col items-start justify-between gap-6 px-5 py-14 md:flex-row md:items-center md:px-8">
            <div>
              <h2 id="cta-heading" className="text-3xl font-semibold tracking-[-.04em] md:text-4xl">
                Start with your paycheck.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-[var(--muted)]">
                One salary, one minute, one clear number — with every deduction explained. Free, no sign-up.
              </p>
            </div>
            <Link
              href={country.href}
              className="shrink-0 rounded-full bg-[var(--green)] px-7 py-4 text-sm font-bold text-[var(--ink)] shadow-sm transition-transform hover:-translate-y-0.5"
            >
              {country.ctaLabel}
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
