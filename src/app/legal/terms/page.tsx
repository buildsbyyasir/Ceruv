import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Ceruv calculators give estimates based on verified 2026 rules — they are not tax or legal advice.",
  alternates: { canonical: "https://ceruv.com/legal/terms" },
};

const jsonLd = {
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
      "name": "Terms of Use",
      "item": "https://ceruv.com/legal/terms"
    }
  ]
};

export default function Terms() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    <main className="bg-[#F3F7FB]">
      <div className="mx-auto max-w-[1200px] px-5 py-10 md:px-8 md:py-14">
        <nav aria-label="Breadcrumb" className="text-sm text-[#4B5563]">
          <Link href="/" className="hover:text-[#4F46E5]">Home</Link>
          <span className="mx-2 text-[#9AA3B2]">/</span>
          <span className="font-semibold text-[#0F1524]">Terms of Use</span>
        </nav>

        <div className="mx-auto mt-8 max-w-[820px] text-center">
          <p className="inline-block rounded-full bg-[#E4E9FD] px-4 py-1.5 text-[11px] font-bold uppercase tracking-[.14em] text-[#4F46E5]">
            Legal
          </p>
          <h1 className="mt-5 text-4xl font-bold leading-[1.08] tracking-[-.03em] text-[#0F1524] md:text-[2.75rem]">
            Terms of Use
          </h1>
          <p className="mt-4 text-sm font-semibold text-[#4B5563]">Last updated: 10 December 2026.</p>
        </div>

        <article className="mx-auto mt-10 max-w-[820px] rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)] md:p-10">
          <section>
            <h2 className="text-xl font-bold text-[#0F1524]">Estimates, not advice</h2>
            <p className="mt-3 text-base leading-8 text-[#4B5563]">
              Ceruv&apos;s calculators give <strong className="text-[#0F1524]">estimates</strong> based on the tax
              rules named on each page, verified against official sources for the tax year shown. They are not tax advice,
              legal advice, or a substitute for your employer&apos;s payroll run or a qualified tax professional.
            </p>
          </section>
          <section className="mt-8">
            <h2 className="text-xl font-bold text-[#0F1524]">Results depend on your inputs</h2>
            <p className="mt-3 text-base leading-8 text-[#4B5563]">
              Results depend on the inputs you enter. A result labelled as an estimate, a withholding figure, or a
              filing-time figure means exactly that — withholding and the tax you actually owe are different numbers, and
              Ceruv shows them separately for that reason. Where a rule is not verified or a jurisdiction is not modelled,
              the calculator says so instead of guessing.
            </p>
          </section>
          <section className="mt-8">
            <h2 className="text-xl font-bold text-[#0F1524]">No warranties; limits of liability</h2>
            <p className="mt-3 text-base leading-8 text-[#4B5563]">
              The site is provided free, as-is, without warranties of any kind. Ceruv is not liable for decisions made
              from an estimate, or for any loss from using the site. Tax rules change; the dataset version and sources on
              each calculator page show which rules a result was computed from — see the{" "}
              <Link href="/methodology" className="font-semibold text-[#0F1524] underline underline-offset-2">methodology page</Link>{" "}
              for how rules are verified and updated.
            </p>
          </section>
          <section className="mt-8">
            <h2 className="text-xl font-bold text-[#0F1524]">Acceptance</h2>
            <p className="mt-3 text-base leading-8 text-[#4B5563]">
              By using the site you agree to these terms. If you do not agree, do not use the calculators.
            </p>
          </section>
          <p className="mt-8 border-t border-[#E6EAF0] pt-6 text-sm text-[#4B5563]">
            <Link href="/legal/privacy" className="font-semibold text-[#4F46E5]">Privacy Policy →</Link>
          </p>
        </article>
      </div>
    </main>
    </>
  );
}