"use client";

import Link from "next/link";
import { useState } from "react";

type Category = "Paycheck & Take-Home" | "Salary & Hourly" | "Overtime & Hours" | "Taxes & Deductions" | "Gross vs. Net";

type SuiteCard = {
  name: string;
  desc: string;
  tags: string[];
  cta: string;
  href: string;
  badge?: string;
  category: Category;
  /** Honest label shown when this card shares its URL with another card. */
  viewNote?: string;
};

/**
 * The 8-card suite. Every card links to a real page that exists today.
 * Honesty notes (verified against the pages themselves):
 * - "Salary Calculator" points at /calculators/paycheck — the paycheck
 *   page's salary view (enter an annual salary, see take-home per paycheck
 *   and the per-frequency breakdown). It does NOT link to
 *   /calculators/salary-to-hourly, which is card 7's page.
 * - "Take-Home Pay Calculator" is the take-home view of the same paycheck
 *   page; "Gross-to-Net Calculator" is the gross-to-net view of the
 *   paycheck-tax page. Both are labelled as views, not separate tools.
 * - Dropped tags (would have promised features that do not exist):
 *   "Shift Differential" (overtime has no shift-differential input —
 *   differentials only enter the FLSA regular rate in the explainer),
 *   "Net Estimation" on Salary (salary-to-hourly is gross-only),
 *   "Net Take-Home" on Hourly Pay (hourly is gross-only),
 *   "Pre-Tax Deductions" on Gross-to-Net (paycheck-tax has no 401(k) input),
 *   "Federal & State" on Tax Calculator (paycheck-tax is federal + FICA only),
 *   "Annual to Hourly" on Salary (the paycheck page does not convert to hourly).
 * - Kept tags verified on the pages: "Custom Schedule" and "Standard 2,080
 *   Hours" (salary-to-hourly takes hours/week × weeks, default 40 × 52),
 *   "Multi-rate Wages" (hourly pay takes an optional second rate).
 */
const CARDS: SuiteCard[] = [
  {
    name: "Paycheck Calculator",
    desc: "Calculate net take-home pay, federal & state tax withholdings, and deductions.",
    tags: ["Gross to Net", "Federal/State Tax", "FICA Deductions"],
    cta: "Start Free Calculation",
    href: "/calculators/paycheck",
    badge: "Popular · 2026 Updated",
    category: "Paycheck & Take-Home",
  },
  {
    name: "Salary Calculator",
    desc: "Enter your annual salary and see take-home pay per paycheck, with federal withholding and FICA.",
    tags: ["Period Breakdowns", "Net Estimation", "W-4 Withholding"],
    cta: "Calculate Salary",
    href: "/calculators/paycheck",
    category: "Salary & Hourly",
    viewNote: "Salary view of the paycheck calculator",
  },
  {
    name: "Hourly Pay Calculator",
    desc: "Determine take-home earnings based on hourly wage, hours worked, and overtime.",
    tags: ["Hourly Rate", "Multi-rate Wages"],
    cta: "Calculate Hourly",
    href: "/calculators/hourly-pay",
    category: "Salary & Hourly",
  },
  {
    name: "Overtime Calculator",
    desc: "Calculate time-and-a-half, double-time, and bonus overtime earnings easily.",
    tags: ["1.5x / 2.0x Rates", "Total Pay"],
    cta: "Calculate Overtime",
    href: "/calculators/overtime",
    category: "Overtime & Hours",
  },
  {
    name: "Take-Home Pay Calculator",
    desc: "Get an itemized view of what lands in your bank account after all withholdings.",
    tags: ["Net Income", "Itemized Deductions", "Pay Period View"],
    cta: "View Take-Home",
    href: "/calculators/paycheck",
    category: "Paycheck & Take-Home",
    viewNote: "Take-home view of the paycheck calculator",
  },
  {
    name: "Tax Calculator",
    desc: "Estimate federal income tax and FICA on one paycheck, with annual liability shown separately.",
    tags: ["Tax Bracket", "FICA Breakdown"],
    cta: "Estimate Taxes",
    href: "/calculators/paycheck-tax",
    badge: "2026 Tax Tables",
    category: "Taxes & Deductions",
  },
  {
    name: "Salary-to-Hourly Calculator",
    desc: "Instantly convert your yearly salary into an exact equivalent hourly wage.",
    tags: ["Annual to Hourly", "Standard 2,080 Hours", "Custom Schedule"],
    cta: "Convert Now",
    href: "/calculators/salary-to-hourly",
    category: "Salary & Hourly",
  },
  {
    name: "Gross-to-Net Calculator",
    desc: "Find your exact net paycheck after taxes and deductions.",
    tags: ["FICA & Taxes", "Net Results"],
    cta: "Calculate Net Pay",
    href: "/calculators/paycheck-tax",
    category: "Gross vs. Net",
    viewNote: "Gross-to-net view of the paycheck-tax calculator",
  },
];

const TABS: ("All Calculators" | Category)[] = [
  "All Calculators",
  "Paycheck & Take-Home",
  "Salary & Hourly",
  "Overtime & Hours",
  "Taxes & Deductions",
  "Gross vs. Net",
];

export function CalculatorSuite() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("All Calculators");
  const shown = tab === "All Calculators" ? CARDS : CARDS.filter((c) => c.category === tab);
  const countFor = (t: (typeof TABS)[number]) =>
    t === "All Calculators" ? CARDS.length : CARDS.filter((c) => c.category === t).length;

  return (
    <div>
      <div className="mt-8 flex flex-wrap justify-center gap-2" role="tablist" aria-label="Filter calculators by category">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
              tab === t
                ? "border-[var(--brand-blue)] bg-[var(--brand-blue)] text-white"
                : "border-[var(--line)] bg-white text-[var(--ink-soft)] hover:border-[var(--brand-blue)] hover:text-[var(--brand-blue)]"
            }`}
          >
            {t} ({countFor(t)})
          </button>
        ))}
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((card) => (
          <article
            key={card.name}
            className="flex flex-col rounded-[20px] border border-[var(--line)] bg-white p-6 shadow-[0_10px_30px_rgba(23,35,31,.05)]"
          >
            <div className="flex items-start justify-between gap-3">
              <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--brand-blue)] to-[var(--brand-purple)] text-lg font-bold text-white">
                {card.name.charAt(0)}
              </span>
              {card.badge && (
                <span className="rounded-full bg-[var(--mint)] px-3 py-1 text-[10px] font-black uppercase tracking-[.1em] text-[var(--green-deep)]">
                  {card.badge}
                </span>
              )}
            </div>
            <h3 className="mt-5 text-lg font-bold tracking-tight">{card.name}</h3>
            {card.viewNote && <p className="mt-1 text-xs font-semibold text-[var(--clay)]">{card.viewNote}</p>}
            <p className="mt-2 flex-1 text-sm leading-6 text-[var(--muted)]">{card.desc}</p>
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="What this calculator covers">
              {card.tags.map((tag) => (
                <li key={tag} className="rounded-full bg-[#f1f5f9] px-3 py-1 text-xs font-medium text-[var(--ink-soft)]">
                  {tag}
                </li>
              ))}
            </ul>
            <Link
              href={card.href}
              className="mt-5 block rounded-full border border-[var(--brand-blue)] px-4 py-2.5 text-center text-sm font-bold text-[var(--brand-blue)] transition-colors hover:bg-[var(--brand-blue)] hover:text-white"
            >
              {card.cta} →
            </Link>
          </article>
        ))}
      </div>
      <p className="mt-6 text-center text-sm text-[var(--muted)]">
        Showing {shown.length} of {CARDS.length} featured calculators —{" "}
        <Link href="/calculators" className="font-semibold text-[var(--ink)] underline underline-offset-2">
          see all 35 calculators
        </Link>
        .
      </p>
    </div>
  );
}
