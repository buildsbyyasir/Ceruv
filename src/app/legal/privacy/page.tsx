import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Ceruv collects no accounts and stores no salary details — calculations run in your browser.",
};

export default function Privacy() {
  return (
    <main className="mx-auto max-w-[760px] px-5 py-14 md:px-8 md:py-20">
      <h1 className="text-4xl font-semibold tracking-[-.04em]">Privacy Policy</h1>
      <p className="mt-3 text-sm text-[var(--muted)]">Last updated: 10 December 2026.</p>
      <p className="mt-6 text-base leading-8 text-[var(--muted)]">
        Ceruv has no accounts and no sign-up. The numbers you enter into a calculator — salary, hours, filing
        status — are processed in your own browser and are not sent to Ceruv, stored on any server, or shared with
        anyone. Closing the page erases your inputs.
      </p>
      <p className="mt-4 text-base leading-8 text-[var(--muted)]">
        Ceruv does not use advertising trackers to follow you across the web, and does not sell personal
        information — there is none to sell. Standard web-server logs (the kind every website keeps, such as the
        page requested and the time) may exist on the hosting platform for security and reliability, and are not
        used to identify individual users.
      </p>
      <p className="mt-4 text-base leading-8 text-[var(--muted)]">
        If this policy changes, the updated version will be posted on this page. Questions can be raised through
        the{" "}
        <Link href="/methodology" className="font-semibold text-[var(--ink)] underline underline-offset-2">methodology page</Link>.
      </p>
    </main>
  );
}
