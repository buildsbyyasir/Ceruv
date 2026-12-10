import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Understanding Paychecks: A Guide to Deductions & Taxes",
  description:
    "What every line on your pay stub means — gross pay, federal withholding, Social Security, Medicare and pre-tax deductions, on verified 2026 US rules.",
};

export default function UnderstandingPaychecks() {
  return (
    <main className="mx-auto max-w-[760px] px-5 py-14 md:px-8 md:py-20">
      <p className="text-sm font-semibold text-[var(--muted)]">
        <Link href="/guides" className="underline underline-offset-2">← All guides</Link>
      </p>
      <h1 className="mt-4 text-4xl font-semibold leading-[1.05] tracking-[-.04em] md:text-5xl">
        Understanding Paychecks: A Guide to Deductions &amp; Taxes
      </h1>
      <p className="mt-5 text-base leading-8 text-[var(--muted)]">
        A pay stub is a short document with a lot packed into it. This guide explains each line in plain language,
        using the 2026 US rules Ceruv&apos;s calculators are built on.
      </p>

      <h2 className="mt-10 text-2xl font-bold">Gross pay comes first</h2>
      <p className="mt-3 text-base leading-8 text-[var(--muted)]">
        Gross pay is what you earned before anything is taken out — your salary divided by pay periods, or your hourly
        rate times hours worked, plus overtime premium and any bonus. Everything else on the stub is a subtraction
        from this number.
      </p>

      <h2 className="mt-10 text-2xl font-bold">Federal income-tax withholding</h2>
      <p className="mt-3 text-base leading-8 text-[var(--muted)]">
        Your employer withholds federal income tax from each paycheck using IRS Publication 15-T. The amount depends
        on your pay, pay frequency, filing status and the entries on your Form W-4. Withholding is not your final tax
        bill: your actual tax is figured once a year from total income minus the standard deduction — $16,100 single,
        $32,200 married filing jointly, $24,150 head of household in 2026 (IRS Rev. Proc. 2025-32). If withholding
        was higher than the tax you owe, you get a refund; if lower, you owe the difference at filing.
      </p>

      <h2 className="mt-10 text-2xl font-bold">Social Security and Medicare (FICA)</h2>
      <p className="mt-3 text-base leading-8 text-[var(--muted)]">
        Social Security is 6.2% of wages, but only on the first $184,500 of wages in 2026 — once year-to-date wages
        pass that cap, Social Security stops and later paychecks are larger. Medicare is 1.45% of all wages, plus
        0.9% Additional Medicare on wages over $200,000. These are the employee shares; your employer pays its own
        share on top.
      </p>

      <h2 className="mt-10 text-2xl font-bold">Pre-tax deductions</h2>
      <p className="mt-3 text-base leading-8 text-[var(--muted)]">
        A pre-tax 401(k) contribution lowers the wages your federal withholding is figured on, so less federal tax is
        withheld. It does not lower your Social Security or Medicare wages — those are still figured on your full pay.
        Health-insurance premiums taken pre-tax work the same way for federal withholding.
      </p>

      <h2 className="mt-10 text-2xl font-bold">State tax</h2>
      <p className="mt-3 text-base leading-8 text-[var(--muted)]">
        Your work state decides the state line. The nine no-income-tax states (Alaska, Florida, Nevada, New
        Hampshire, South Dakota, Tennessee, Texas, Washington, Wyoming) are $0 on wages. Ceruv models state tax for
        California, North Carolina, South Carolina, Indiana, Ohio, Virginia, Michigan, Maryland, Missouri and
        Oklahoma; every other state is not modelled yet and the calculator says so instead of guessing.
      </p>

      <h2 className="mt-10 text-2xl font-bold">Check your own numbers</h2>
      <p className="mt-3 text-base leading-8 text-[var(--muted)]">
        Enter your salary in the{" "}
        <Link href="/calculators/paycheck" className="font-semibold text-[var(--ink)] underline underline-offset-2">paycheck calculator</Link>{" "}
        and compare each line with your pay stub. If a line differs by more than a few dollars, check your W-4 and
        your pre-tax deductions first — those two explain most gaps.
      </p>

      <section className="mt-12 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 text-sm leading-7 text-[var(--muted)]">
        <h2 className="text-base font-bold text-[var(--ink)]">Sources</h2>
        <ul className="mt-2 list-disc pl-5">
          <li>IRS Publication 15-T (2026), Federal Income Tax Withholding Methods</li>
          <li>IRS Rev. Proc. 2025-32 — 2026 tax brackets, standard deductions, child tax credit ($2,200)</li>
          <li>Social Security Administration — 2026 wage base $184,500</li>
        </ul>
        <p className="mt-3">Estimates only — not tax or legal advice.</p>
      </section>
    </main>
  );
}
