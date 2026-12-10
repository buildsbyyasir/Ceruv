import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Ceruv calculators give estimates based on verified 2026 rules — they are not tax or legal advice.",
};

export default function Terms() {
  return (
    <main className="mx-auto max-w-[760px] px-5 py-14 md:px-8 md:py-20">
      <h1 className="text-4xl font-semibold tracking-[-.04em]">Terms of Use</h1>
      <p className="mt-3 text-sm text-[var(--muted)]">Last updated: 10 December 2026.</p>
      <p className="mt-6 text-base leading-8 text-[var(--muted)]">
        Ceruv&apos;s calculators give <strong className="text-[var(--ink)]">estimates</strong> based on the tax
        rules named on each page, verified against official sources for the tax year shown. They are not tax advice,
        legal advice, or a substitute for your employer&apos;s payroll run or a qualified tax professional.
      </p>
      <p className="mt-4 text-base leading-8 text-[var(--muted)]">
        Results depend on the inputs you enter. A result labelled as an estimate, a withholding figure, or a
        filing-time figure means exactly that — withholding and the tax you actually owe are different numbers, and
        Ceruv shows them separately for that reason. Where a rule is not verified or a jurisdiction is not modelled,
        the calculator says so instead of guessing.
      </p>
      <p className="mt-4 text-base leading-8 text-[var(--muted)]">
        The site is provided free, as-is, without warranties of any kind. Ceruv is not liable for decisions made
        from an estimate, or for any loss from using the site. Tax rules change; the dataset version and sources on
        each calculator page show which rules a result was computed from — see the{" "}
        <Link href="/methodology" className="font-semibold text-[var(--ink)] underline underline-offset-2">methodology page</Link>{" "}
        for how rules are verified and updated.
      </p>
      <p className="mt-4 text-base leading-8 text-[var(--muted)]">
        By using the site you agree to these terms. If you do not agree, do not use the calculators.
      </p>
    </main>
  );
}
