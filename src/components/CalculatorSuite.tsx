"use client";

import Link from "next/link";
import { useState } from "react";
import { DIRECTORY_GROUPS, DIRECTORY_TOTAL } from "@/lib/directory-data";
import { SUITE_CARDS, type SuiteCardData, type SuiteCategory } from "@/lib/suite-cards";

export { SUITE_CARDS as CARDS };

type SuiteCard = SuiteCardData & { icon: React.ReactNode };

function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
    >
      {children}
    </svg>
  );
}

/** Card icons, keyed by card name — copy lives in src/lib/suite-cards.ts. */
const ICONS: Record<string, React.ReactNode> = {
  "Paycheck Calculator": (
    <Icon>
      <path d="M5 3h14v18l-2.3-1.5L14.4 21l-2.4-1.5L9.6 21l-2.3-1.5L5 21z" />
      <path d="M9 7h6M9 11h6M9 15h4" />
    </Icon>
  ),
  "Salary Calculator": (
    <Icon>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 15.5h.01M12 15.5h.01M15.5 15.5h.01" />
    </Icon>
  ),
  "Hourly Pay Calculator": (
    <Icon>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </Icon>
  ),
  "Overtime Calculator": (
    <Icon>
      <circle cx="12" cy="13" r="8" />
      <path d="M12 9v4l2.5 1.5M9.5 2.5h5M12 2.5V6" />
    </Icon>
  ),
  "Take-Home Pay Calculator": (
    <Icon>
      <path d="M3 7a2 2 0 0 1 2-2h13a1 1 0 0 1 1 1v2a2 2 0 0 0 0 4v2a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2z" />
      <path d="M16 12h.01" />
    </Icon>
  ),
  "Tax Calculator": (
    <Icon>
      <path d="M6 2.5h9L19 6.5v15H6z" />
      <path d="M14.5 2.5v4.5H19M9 12.5h6M9 16h6" />
    </Icon>
  ),
  "Salary-to-Hourly Calculator": (
    <Icon>
      <path d="M4 7h13M13 3.5 16.5 7 13 10.5M20 17H7M11 13.5 7.5 17 11 20.5" />
    </Icon>
  ),
  "Gross-to-Net Calculator": (
    <Icon>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 10h18M7 15h4" />
    </Icon>
  ),
};

const CARDS: SuiteCard[] = SUITE_CARDS.map((c) => ({ ...c, icon: ICONS[c.name] }));

const TABS: ("All Calculators" | SuiteCategory)[] = [
  "All Calculators",
  "Paycheck & Take-Home",
  "Salary & Hourly",
  "Overtime & Hours",
  "Taxes & Deductions",
  "Gross vs. Net",
];

/** Every calculator in the directory, for the "See More" expansion. */
export const ALL_CALCULATORS = DIRECTORY_GROUPS.flatMap((g) => g.entries);

function CardTile({ card }: { card: SuiteCard }) {
  return (
    <article className="flex flex-col rounded-[20px] border border-[var(--line)] bg-white p-6 shadow-[0_10px_30px_rgba(23,35,31,.05)]">
      <div className="flex items-start justify-between gap-3">
        <span
          aria-hidden="true"
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--brand-blue)] to-[var(--brand-purple)] text-white"
        >
          {card.icon}
        </span>
        {card.badge && (
          <span className="rounded-full bg-[var(--mint)] px-3 py-1 text-[10px] font-black uppercase tracking-[.1em] text-[var(--green-deep)]">
            {card.badge}
          </span>
        )}
      </div>
      <h3 className="mt-5 text-lg font-bold tracking-tight">{card.name}</h3>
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
  );
}

export function CalculatorSuite() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("All Calculators");
  const [expanded, setExpanded] = useState(false);
  const shown = tab === "All Calculators" ? CARDS : CARDS.filter((c) => c.category === tab);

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
            {t}
          </button>
        ))}
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((card) => (
          <CardTile key={card.name} card={card} />
        ))}
      </div>
      <p className="mt-6 text-center text-sm text-[var(--muted)]">
        Showing {shown.length} of {CARDS.length} featured calculators.
      </p>
      {expanded && (
        <div className="mt-10">
          <h3 className="text-center text-xl font-bold tracking-tight">All {DIRECTORY_TOTAL} calculators</h3>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ALL_CALCULATORS.map((entry) => (
              <article
                key={entry.href}
                className="flex flex-col rounded-[20px] border border-[var(--line)] bg-white p-6 shadow-[0_10px_30px_rgba(23,35,31,.05)]"
              >
                <h3 className="text-lg font-bold tracking-tight">{entry.name}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-[var(--muted)]">{entry.desc}</p>
                <Link
                  href={entry.href}
                  className="mt-5 block rounded-full border border-[var(--brand-blue)] px-4 py-2.5 text-center text-sm font-bold text-[var(--brand-blue)] transition-colors hover:bg-[var(--brand-blue)] hover:text-white"
                >
                  Open Calculator →
                </Link>
              </article>
            ))}
          </div>
        </div>
      )}
      <div className="mt-8 text-center">
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
          className="rounded-full bg-[var(--brand-blue)] px-7 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#1d4ed8]"
        >
          {expanded ? "Show Less ↑" : "See More — All Calculators ↓"}
        </button>
      </div>
    </div>
  );
}
