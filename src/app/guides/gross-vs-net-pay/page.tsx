import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gross Pay vs Net Pay: What You Actually Keep",
  description:
    "Gross pay is the headline number; net pay is what your budget runs on. A worked 2026 example — $75,000 single, biweekly — and what makes the two differ.",
};

export default function GrossVsNetPay() {
  return (
    <main className="mx-auto max-w-[760px] px-5 py-14 md:px-8 md:py-20">
      <p className="text-sm font-semibold text-[var(--muted)]">
        <Link href="/guides" className="underline underline-offset-2">← All guides</Link>
      </p>
      <h1 className="mt-4 text-4xl font-semibold leading-[1.05] tracking-[-.04em] md:text-5xl">
        Gross Pay vs Net Pay: What You Actually Keep
      </h1>
      <p className="mt-5 text-base leading-8 text-[var(--muted)]">
        Gross pay is what you earn. Net pay — take-home pay — is what lands in your bank account. The gap between
        them is taxes and deductions, and it is bigger than most people expect when they read an offer letter.
      </p>

      <h2 className="mt-10 text-2xl font-bold">The definitions</h2>
      <p className="mt-3 text-base leading-8 text-[var(--muted)]">
        <strong className="text-[var(--ink)]">Gross pay</strong> is pay before any tax or deduction: salary divided
        by pay periods, or hourly rate times hours plus overtime premium.{" "}
        <strong className="text-[var(--ink)]">Net pay</strong> is gross pay minus federal income-tax withholding,
        Social Security, Medicare, state tax where it applies, and any pre-tax or post-tax deductions such as a
        401(k). Net pay is not &ldquo;salary after tax&rdquo; in the filing sense — filing-time credits, refunds and
        amounts owed are not in it.
      </p>

      <h2 className="mt-10 text-2xl font-bold">A worked example</h2>
      <p className="mt-3 text-base leading-8 text-[var(--muted)]">
        Take a $75,000 salary, paid biweekly, single, no 401(k), federal only (2026 rules):
      </p>
      <ul className="mt-4 space-y-2 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 text-base leading-7">
        <li className="flex justify-between gap-4"><span>Gross pay per paycheck</span><strong>$2,884.62</strong></li>
        <li className="flex justify-between gap-4"><span>Federal income tax withheld</span><strong>−$295.00</strong></li>
        <li className="flex justify-between gap-4"><span>Social Security (6.2%)</span><strong>−$178.85</strong></li>
        <li className="flex justify-between gap-4"><span>Medicare (1.45%)</span><strong>−$41.83</strong></li>
        <li className="flex justify-between gap-4 border-t border-[var(--line)] pt-2"><span>Take-home pay per paycheck</span><strong>$2,368.94</strong></li>
        <li className="flex justify-between gap-4"><span>Take-home pay, annual</span><strong>$61,592.50</strong></li>
      </ul>
      <p className="mt-4 text-base leading-8 text-[var(--muted)]">
        About 18% of gross pay never reaches the bank account in this example — and state tax, where it applies,
        takes more. Run your own salary in the{" "}
        <Link href="/calculators/paycheck" className="font-semibold text-[var(--ink)] underline underline-offset-2">paycheck calculator</Link>{" "}
        to see your gap.
      </p>

      <h2 className="mt-10 text-2xl font-bold">What makes the gap bigger or smaller</h2>
      <p className="mt-3 text-base leading-8 text-[var(--muted)]">
        <strong className="text-[var(--ink)]">Filing status and W-4.</strong> Single, married filing jointly, head
        of household and married filing separately use different withholding tables. W-4 Steps 2–4 — a working spouse,
        child credits, extra deductions or extra withholding — move the federal line directly.
      </p>
      <p className="mt-3 text-base leading-8 text-[var(--muted)]">
        <strong className="text-[var(--ink)]">401(k).</strong> A pre-tax contribution lowers federal withholding
        wages, so less federal tax is withheld — but Social Security and Medicare are still figured on full pay.
      </p>
      <p className="mt-3 text-base leading-8 text-[var(--muted)]">
        <strong className="text-[var(--ink)]">Overtime and bonuses.</strong> Both are taxable income. Bonuses are
        usually withheld at a flat 22% in the US, which is why a bonus feels smaller than expected — the flat rate
        is withholding, not the final tax on it.
      </p>
      <p className="mt-3 text-base leading-8 text-[var(--muted)]">
        <strong className="text-[var(--ink)]">State.</strong> State tax is included for California, North Carolina,
        South Carolina, Indiana, Ohio, Virginia, Michigan, Maryland, Missouri and Oklahoma on their own Ceruv state
        pages; the nine no-income-tax states are $0; other states are not modelled yet.
      </p>

      <section className="mt-12 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 text-sm leading-7 text-[var(--muted)]">
        <h2 className="text-base font-bold text-[var(--ink)]">Sources</h2>
        <ul className="mt-2 list-disc pl-5">
          <li>IRS Publication 15-T (2026) — withholding; example figures from Ceruv&apos;s verified 2026 engine</li>
          <li>IRS Rev. Proc. 2025-32 — 2026 brackets and standard deductions</li>
        </ul>
        <p className="mt-3">Estimates only — not tax or legal advice.</p>
      </section>
    </main>
  );
}
