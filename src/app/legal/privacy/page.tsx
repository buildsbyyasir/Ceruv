import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Ceruv collects no accounts and stores no salary details — calculations run in your browser.",
  alternates: { canonical: "https://ceruv.com/legal/privacy" },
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
      "name": "Privacy Policy",
      "item": "https://ceruv.com/legal/privacy"
    }
  ]
};

export default function Privacy() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    <main className="bg-[#F3F7FB]">
      <div className="mx-auto max-w-[1200px] px-5 py-10 md:px-8 md:py-14">
        <nav aria-label="Breadcrumb" className="text-sm text-[#4B5563]">
          <Link href="/" className="hover:text-[#4F46E5]">Home</Link>
          <span className="mx-2 text-[#9AA3B2]">/</span>
          <span className="font-semibold text-[#0F1524]">Privacy Policy</span>
        </nav>

        <div className="mx-auto mt-8 max-w-[820px] text-center">
          <p className="inline-block rounded-full bg-[#E4E9FD] px-4 py-1.5 text-[11px] font-bold uppercase tracking-[.14em] text-[#4F46E5]">
            Legal
          </p>
          <h1 className="mt-5 text-4xl font-bold leading-[1.08] tracking-[-.03em] text-[#0F1524] md:text-[2.75rem]">
            Privacy Policy
          </h1>
          <p className="mt-4 text-sm font-semibold text-[#4B5563]">Last updated: 10 December 2026.</p>
        </div>

        <article className="mx-auto mt-10 max-w-[820px] rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)] md:p-10">
          <section>
            <h2 className="text-xl font-bold text-[#0F1524]">Your calculator inputs stay in your browser</h2>
            <p className="mt-3 text-base leading-8 text-[#4B5563]">
              Ceruv has no accounts and no sign-up. The numbers you enter into a calculator — salary, hours, filing
              status — are processed in your own browser and are not sent to Ceruv, stored on any server, or shared with
              anyone. Closing the page erases your inputs.
            </p>
          </section>
          <section className="mt-8">
            <h2 className="text-xl font-bold text-[#0F1524]">No advertising trackers, no sale of personal information</h2>
            <p className="mt-3 text-base leading-8 text-[#4B5563]">
              Ceruv does not use advertising trackers to follow you across the web, and does not sell personal
              information — there is none to sell. Standard web-server logs (the kind every website keeps, such as the
              page requested and the time) may exist on the hosting platform for security and reliability, and are not
              used to identify individual users.
            </p>
          </section>
          <section className="mt-8">
            <h2 className="text-xl font-bold text-[#0F1524]">Changes to this policy</h2>
            <p className="mt-3 text-base leading-8 text-[#4B5563]">
              If this policy changes, the updated version will be posted on this page. Questions can be raised through
              the{" "}
              <Link href="/methodology" className="font-semibold text-[#0F1524] underline underline-offset-2">methodology page</Link>.
            </p>
          </section>
          <p className="mt-8 border-t border-[#E6EAF0] pt-6 text-sm text-[#4B5563]">
            <Link href="/legal/terms" className="font-semibold text-[#4F46E5]">Terms of Use →</Link>
          </p>
        </article>
      </div>
    </main>
    </>
  );
}