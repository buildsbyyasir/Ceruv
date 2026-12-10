"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { DIRECTORY_GROUPS, DIRECTORY_TOTAL, type DirectoryEntry } from "@/lib/directory-data";
import { searchCalculators } from "@/lib/directory-search";

/**
 * /calculators directory — redesigned to the supplied screenshot
 * (image-9bc8ba66): working search, filter pills, and the four screenshot
 * groups holding the REAL 35 tools from directory-data.ts. No tool is
 * invented: screenshot cards with no matching route were substituted with
 * the closest real tools (see the group mapping below).
 *
 * Screenshot groups (real tools only):
 * - "Paycheck & Net Income Tools": Paycheck calculator, Biweekly paycheck
 *   calculator, the 11 US state paycheck calculators and the 14 country
 *   take-home pay calculators. Screenshot cards "Take-Home Pay Calculator"
 *   and "Gross-to-Net Calculator" have no standalone routes, so the real
 *   take-home calculators stand in for them.
 * - "Salary & Hourly Pay Tools": Hourly Pay, Salary to Hourly, Pay Raise.
 *   Screenshot card "Salary Calculator" has no standalone route; the real
 *   Salary to Hourly calculator is the salary tool.
 * - "Overtime & Deductions Tools": Overtime, Weighted Average Overtime,
 *   California Overtime. Screenshot card "Payroll Deductions Calculator"
 *   has no route; the closest real tool is the Paycheck Tax calculator
 *   (every tax line / deduction on a paycheck), listed once under
 *   "Tax & Comparison Tools".
 * - "Tax & Comparison Tools": Paycheck Tax calculator, Bonus calculator.
 *   Screenshot cards "Income Tax Calculator" and "Pay Comparison Tool"
 *   have no routes; Paycheck Tax (withholding vs liability) and Bonus
 *   (22% flat vs aggregate) plus Salary to Hourly / Pay Raise are the
 *   real comparison tools.
 */

const ALL_TOOLS = DIRECTORY_GROUPS.flatMap((g) => g.entries);

const PAYCHECK_GROUP: DirectoryEntry[] = ALL_TOOLS.filter((e) =>
  [
    "/calculators/paycheck",
    "/calculators/biweekly-paycheck",
    "/calculators/california-paycheck",
    "/calculators/north-carolina-paycheck",
    "/calculators/tennessee-paycheck",
    "/calculators/south-carolina-paycheck",
    "/calculators/indiana-paycheck",
    "/calculators/ohio-paycheck",
    "/calculators/virginia-paycheck",
    "/calculators/michigan-paycheck",
    "/calculators/maryland-paycheck",
    "/calculators/missouri-paycheck",
    "/calculators/oklahoma-paycheck",
    "/calculators/canada-paycheck",
    "/calculators/brazil-take-home-pay",
    "/calculators/mexico-take-home-pay",
    "/calculators/uk-take-home-pay",
    "/calculators/ireland-take-home-pay",
    "/calculators/germany-take-home-pay",
    "/calculators/france-take-home-pay",
    "/calculators/netherlands-take-home-pay",
    "/calculators/italy-take-home-pay",
    "/calculators/spain-take-home-pay",
    "/calculators/australia-take-home-pay",
    "/calculators/singapore-take-home-pay",
    "/calculators/india-take-home-pay",
    "/calculators/japan-take-home-pay",
  ].includes(e.href),
);

const SALARY_GROUP: DirectoryEntry[] = ALL_TOOLS.filter((e) =>
  ["/calculators/hourly-pay", "/calculators/salary-to-hourly", "/calculators/pay-raise"].includes(e.href),
);

const OVERTIME_GROUP: DirectoryEntry[] = ALL_TOOLS.filter((e) =>
  [
    "/calculators/overtime",
    "/calculators/weighted-average-overtime",
    "/calculators/california-overtime",
  ].includes(e.href),
);

const TAX_GROUP: DirectoryEntry[] = ALL_TOOLS.filter((e) =>
  ["/calculators/paycheck-tax", "/calculators/bonus"].includes(e.href),
);

/** Tools that compare two outcomes or methods (the "Compare & Estimate" lens). */
const COMPARE_GROUP: DirectoryEntry[] = ALL_TOOLS.filter((e) =>
  [
    "/calculators/salary-to-hourly",
    "/calculators/pay-raise",
    "/calculators/bonus",
    "/calculators/paycheck-tax",
  ].includes(e.href),
);

type DisplayGroup = { id: string; title: string; icon: IconKey; entries: DirectoryEntry[] };

const DISPLAY_GROUPS: DisplayGroup[] = [
  { id: "paycheck", title: "Paycheck & Net Income Tools", icon: "wallet", entries: PAYCHECK_GROUP },
  { id: "salary", title: "Salary & Hourly Pay Tools", icon: "briefcase", entries: SALARY_GROUP },
  { id: "overtime", title: "Overtime & Deductions Tools", icon: "clock", entries: OVERTIME_GROUP },
  { id: "tax", title: "Tax & Comparison Tools", icon: "scale", entries: TAX_GROUP },
];

type FilterId = "all" | "paycheck" | "salary" | "tax" | "overtime" | "compare";

const FILTERS: { id: FilterId; label: string }[] = [
  { id: "all", label: "All Tools" },
  { id: "paycheck", label: "Paycheck & Income" },
  { id: "salary", label: "Salary & Hourly" },
  { id: "tax", label: "Tax & Deductions" },
  { id: "overtime", label: "Overtime & Hours" },
  { id: "compare", label: "Compare & Estimate" },
];

/** CTA label per tool — matches the screenshot wording where a real tool fits. */
function ctaLabel(entry: DirectoryEntry): string {
  switch (entry.href) {
    case "/calculators/paycheck":
    case "/calculators/biweekly-paycheck":
      return "Calculate Paycheck";
    case "/calculators/paycheck-tax":
      return "See Tax Lines";
    case "/calculators/hourly-pay":
      return "Calculate Hourly";
    case "/calculators/salary-to-hourly":
      return "Convert Now";
    case "/calculators/pay-raise":
      return "Calculate Raise";
    case "/calculators/bonus":
      return "Calculate Bonus";
    case "/calculators/overtime":
    case "/calculators/weighted-average-overtime":
    case "/calculators/california-overtime":
      return "Calculate Overtime";
    default:
      return "Calculate Take-Home";
  }
}

type IconKey =
  | "wallet"
  | "briefcase"
  | "clock"
  | "scale"
  | "receipt"
  | "calendar"
  | "percent"
  | "swap"
  | "trend"
  | "gift"
  | "globe"
  | "calculator";

/** Thin line icons, stroked with the purple-blue gradient (#6366F1 → #8B5CF6). No letters, no emoji. */
function ToolIcon({ icon, className }: { icon: IconKey; className?: string }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "url(#ceruv-icon-grad)",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true,
  };
  switch (icon) {
    case "wallet":
      return (
        <svg {...common}>
          <path d="M20 7H5a2 2 0 0 1 0-4h13v4" />
          <path d="M3 5v14a2 2 0 0 0 2 2h16a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1H5" />
          <circle cx="17" cy="15" r="1" fill="url(#ceruv-icon-grad)" stroke="none" />
        </svg>
      );
    case "briefcase":
      return (
        <svg {...common}>
          <rect x="2" y="7" width="20" height="14" rx="2" />
          <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
          <path d="M2 13h20" />
        </svg>
      );
    case "clock":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case "scale":
      return (
        <svg {...common}>
          <path d="M12 3v18" />
          <path d="M5 7h14" />
          <path d="m7 7-3 6a3.5 3.5 0 0 0 6 0L7 7Z" />
          <path d="m17 7-3 6a3.5 3.5 0 0 0 6 0l-3-6Z" />
        </svg>
      );
    case "receipt":
      return (
        <svg {...common}>
          <path d="M5 3h14v18l-2.3-1.5L14.5 21l-2.5-1.5L9.5 21l-2.2-1.5L5 21V3Z" />
          <path d="M9 8h6M9 12h6" />
        </svg>
      );
    case "calendar":
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="17" rx="2" />
          <path d="M8 2v4M16 2v4M3 9h18" />
        </svg>
      );
    case "percent":
      return (
        <svg {...common}>
          <path d="M19 5 5 19" />
          <circle cx="7" cy="7" r="2.5" />
          <circle cx="17" cy="17" r="2.5" />
        </svg>
      );
    case "swap":
      return (
        <svg {...common}>
          <path d="M7 4v13M7 4 3.5 7.5M7 4l3.5 3.5" />
          <path d="M17 20V7m0 13 3.5-3.5M17 20l-3.5-3.5" />
        </svg>
      );
    case "trend":
      return (
        <svg {...common}>
          <path d="m3 17 6-6 4 4 8-8" />
          <path d="M15 7h6v6" />
        </svg>
      );
    case "gift":
      return (
        <svg {...common}>
          <rect x="3" y="8" width="18" height="4" />
          <path d="M5 12v9h14v-9" />
          <path d="M12 8v13" />
          <path d="M12 8s-4.5.3-4.5-2.2C7.5 3.5 11 4 12 8Zm0 0s4.5.3 4.5-2.2C16.5 3.5 13 4 12 8Z" />
        </svg>
      );
    case "globe":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18" />
          <path d="M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z" />
        </svg>
      );
    case "calculator":
    default:
      return (
        <svg {...common}>
          <rect x="4" y="2" width="16" height="20" rx="2" />
          <path d="M8 6h8" />
          <path d="M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h.01M16 19h.01" />
        </svg>
      );
  }
}

function iconFor(entry: DirectoryEntry): IconKey {
  switch (entry.href) {
    case "/calculators/paycheck":
      return "receipt";
    case "/calculators/biweekly-paycheck":
      return "calendar";
    case "/calculators/paycheck-tax":
      return "percent";
    case "/calculators/hourly-pay":
      return "clock";
    case "/calculators/salary-to-hourly":
      return "swap";
    case "/calculators/pay-raise":
      return "trend";
    case "/calculators/bonus":
      return "gift";
    case "/calculators/overtime":
    case "/calculators/weighted-average-overtime":
    case "/calculators/california-overtime":
      return "clock";
    default:
      return entry.href.includes("take-home") || entry.href.includes("-paycheck")
        ? "globe"
        : "calculator";
  }
}

function CalculatorCard({ entry }: { entry: DirectoryEntry }) {
  const isPaycheck = entry.href === "/calculators/paycheck";
  return (
    <article className="card-white flex flex-col p-6 transition-shadow hover:shadow-[0_16px_40px_rgba(15,21,36,.08)]">
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eef2ff]">
          <ToolIcon icon={iconFor(entry)} className="h-6 w-6" />
        </span>
        <span className="pill-badge px-2.5 py-1 text-[10px] tracking-[.12em]">{entry.tag}</span>
      </div>
      <h3 className="mt-4 text-lg font-bold tracking-tight text-[var(--ink)]">
        {entry.name}
        {isPaycheck && (
          <span className="pill-badge ml-2 px-2 py-0.5 align-middle text-[10px] tracking-wide">Popular</span>
        )}
      </h3>
      <p className="mt-2 flex-1 text-sm leading-6 text-[var(--muted)]">{entry.desc}</p>
      {isPaycheck && (
        <div aria-hidden="true" className="mt-4 rounded-xl border border-[var(--line)] bg-[#f9fbfc] p-4">
          <p className="text-[11px] font-bold uppercase tracking-[.14em] text-[var(--muted)]">Inputs preview</p>
          <dl className="mt-3 space-y-2.5 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-[var(--muted)]">Gross pay</dt>
              <dd className="rounded-md border border-[var(--line)] bg-white px-2.5 py-1 font-semibold">$75,000</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-[var(--muted)]">Frequency</dt>
              <dd className="rounded-md border border-[var(--line)] bg-white px-2.5 py-1 font-semibold">Bi-weekly</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-[var(--muted)]">Filing status</dt>
              <dd className="rounded-md border border-[var(--line)] bg-white px-2.5 py-1 font-semibold">Single</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-[var(--muted)]">Pre-tax deductions</dt>
              <dd className="rounded-md border border-[var(--line)] bg-white px-2.5 py-1 font-semibold">$0</dd>
            </div>
          </dl>
        </div>
      )}
      <Link href={entry.href} className="btn-gradient mt-5 w-full px-5 py-3 text-sm text-white">
        {ctaLabel(entry)} <span aria-hidden="true">→</span>
      </Link>
    </article>
  );
}

export function CalculatorDirectory() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterId>("all");

  const searchHits = useMemo(
    () => (query.trim() === "" ? null : new Set(searchCalculators(query).map((e) => e.href))),
    [query],
  );

  const visibleGroups = useMemo(() => {
    const inFilter = (e: DirectoryEntry): boolean => {
      if (filter === "all") return true;
      if (filter === "compare") return COMPARE_GROUP.some((c) => c.href === e.href);
      const group = DISPLAY_GROUPS.find((g) => g.id === filter);
      return group ? group.entries.some((x) => x.href === e.href) : true;
    };
    const inSearch = (e: DirectoryEntry): boolean => (searchHits === null ? true : searchHits.has(e.href));
    return DISPLAY_GROUPS.map((g) => ({
      ...g,
      entries: g.entries.filter((e) => inFilter(e) && inSearch(e)),
    })).filter((g) => g.entries.length > 0);
  }, [filter, searchHits]);

  const visibleCount = visibleGroups.reduce((n, g) => n + g.entries.length, 0);

  return (
    <div id="directory">
      {/* Shared gradient def for all card icons (one def, referenced by url). */}
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <defs>
          <linearGradient id="ceruv-icon-grad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
            <stop stopColor="#6366f1" />
            <stop offset="1" stopColor="#8b5cf6" />
          </linearGradient>
        </defs>
      </svg>

      <div className="mt-8">
        <label htmlFor="directory-search" className="sr-only">
          Search calculators
        </label>
        <div className="relative">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#6b7280"
            strokeWidth="2"
            strokeLinecap="round"
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            id="directory-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search calculators (e.g., overtime, paycheck, hourly)…"
            autoComplete="off"
            className="w-full rounded-xl border border-[var(--line)] bg-white py-3.5 pl-12 pr-4 text-base text-[var(--ink)] shadow-sm placeholder:text-[var(--muted)] focus:border-[var(--brand-blue)] focus:outline-none"
          />
        </div>
      </div>

      <div
        role="group"
        aria-label="Filter calculators by category"
        className="mt-4 flex flex-wrap gap-2 rounded-2xl bg-[#f4f6fa] p-2"
      >
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
            className="filter-tab px-4 py-2 text-sm"
          >
            {f.label}
          </button>
        ))}
      </div>

      <p className="mt-4 text-sm text-[var(--muted)]" aria-live="polite">
        {query.trim() !== "" || filter !== "all"
          ? `Showing ${visibleCount} of ${DIRECTORY_TOTAL} calculators`
          : `${DIRECTORY_TOTAL} free calculators — no sign-up, no registration.`}
      </p>

      {visibleGroups.length === 0 ? (
        <p className="card-white mt-6 p-8 text-center text-sm leading-7 text-[var(--muted)]">
          No calculator matches &ldquo;{query.trim()}&rdquo;
          {filter !== "all" ? ` in ${FILTERS.find((f) => f.id === filter)?.label}` : ""}. Try
          &ldquo;paycheck&rdquo;, &ldquo;overtime&rdquo; or a state name.
        </p>
      ) : (
        visibleGroups.map((group) => (
          <section key={group.id} id={`group-${group.id}`} aria-labelledby={`${group.id}-heading`} className="mt-10">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#eef2ff]">
                <ToolIcon icon={group.icon} className="h-5 w-5" />
              </span>
              <h2 id={`${group.id}-heading`} className="text-xl font-bold tracking-tight text-[var(--ink)] md:text-2xl">
                {group.title}
              </h2>
              <span className="text-sm text-[var(--muted)]">
                ({group.entries.length})
              </span>
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {group.entries.map((entry) => (
                <CalculatorCard key={entry.href} entry={entry} />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
