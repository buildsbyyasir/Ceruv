import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Guides & Educational Resources",
  description:
    "Short, sourced guides to paychecks, gross vs net pay, and overtime rules — built on verified 2026 US tax and payroll rules. Free, no sign-up.",
};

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

export default function GuidesIndex() {
  return (
    <main className="mx-auto max-w-[1240px] px-5 py-14 md:px-8 md:py-20">
      <p className="text-[10px] font-black uppercase tracking-[.22em] text-[var(--clay)]">Guides</p>
      <h1 className="mt-4 max-w-[640px] text-4xl font-semibold leading-[1.04] tracking-[-.055em] md:text-5xl">
        Guides &amp; Educational Resources
      </h1>
      <p className="mt-4 max-w-[620px] text-base leading-7 text-[var(--muted)]">
        Short guides to the pay questions people actually ask — written in plain language, with the 2026 rules and
        official sources named. Nothing here is tax advice.
      </p>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {GUIDES.map((g) => (
          <article key={g.href} className="flex flex-col rounded-[20px] border border-[var(--line)] bg-white p-6">
            <h2 className="text-lg font-bold leading-7">
              <Link href={g.href} className="hover:text-[var(--brand-blue)]">
                {g.title}
              </Link>
            </h2>
            <p className="mt-2 flex-1 text-sm leading-6 text-[var(--muted)]">{g.desc}</p>
            <Link href={g.href} className="mt-4 text-sm font-bold text-[var(--brand-blue)]">
              Read the guide →
            </Link>
          </article>
        ))}
      </div>
    </main>
  );
}
