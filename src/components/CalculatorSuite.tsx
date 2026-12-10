"use client";

import Link from "next/link";
import { useState } from "react";
import { DIRECTORY_GROUPS, DIRECTORY_TOTAL } from "@/lib/directory-data";
import { SUITE_CARDS, type SuiteCardData, type SuiteCategory } from "@/lib/suite-cards";

export { SUITE_CARDS as CARDS };

type SuiteCard = SuiteCardData & { icon: React.ReactNode };

/**
 * Thin line icons in the screenshot's indigo → violet gradient.
 * No letters, no emoji, no filled placeholders — every icon is a real SVG.
 */
function Icon({ children, className = "h-7 w-7" }: { children: React.ReactNode; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="url(#ceruvIconGrad)"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {children}
    </svg>
  );
}

function IconDefs() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <defs>
        <linearGradient id="ceruvIconGrad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Card icons, keyed by card name — copy lives in src/lib/suite-cards.ts. */
const ICONS: Record<string, React.ReactNode> = {
  "Paycheck Calculator": (
    <Icon>
      <path d="M6 2.5h12V21l-2-1.4-2 1.4-2-1.4L10 21l-2-1.4L6 21z" />
      <path d="M12 6.5v6M14.2 8.2c-.5-.9-1.3-1.4-2.2-1.4-1.2 0-2.1.8-2.1 1.9 0 2.6 4.3 1.3 4.3 3.7 0 1.1-.9 1.9-2.2 1.9-.9 0-1.7-.5-2.2-1.4" />
    </Icon>
  ),
  "Salary Calculator": (
    <Icon>
      <rect x="5" y="2.5" width="14" height="19" rx="2.5" />
      <path d="M8.5 6.5h7M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5h.01M8.5 18h.01M12 18h.01M15.5 18h.01" />
    </Icon>
  ),
  "Hourly Pay Calculator": (
    <Icon>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 6.5V12l3.5 2" />
      <text x="12" y="11" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#6366f1" stroke="none">
        $
      </text>
    </Icon>
  ),
  "Overtime Calculator": (
    <Icon>
      <circle cx="12" cy="13.5" r="7.5" />
      <path d="M12 9.5v4l2.8 1.6M9.5 2.5h5M12 2.5V6" />
      <path d="M18.5 3.5l1.8 1-1.8 1z" fill="#8b5cf6" stroke="none" />
    </Icon>
  ),
  "Take-Home Pay Calculator": (
    <Icon>
      <path d="M20 7.5H5a2 2 0 0 1 0-4h13a1 1 0 0 1 1 1v3" />
      <path d="M3 5.5V19a2 2 0 0 0 2 2h16a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1H5" />
      <path d="M17.5 14.5h.01" strokeWidth="2.4" />
    </Icon>
  ),
  "Tax Calculator": (
    <Icon>
      <path d="M6 2.5h8.5L19 7v14.5H6z" />
      <path d="M14 2.5V7.5H19" />
      <path d="M9 12.5h6M9 16h4" />
      <circle cx="17" cy="16.5" r="3.2" fill="#eef0fe" />
      <path d="M15.8 16.5h2.4M16.6 15.4v2.2" strokeWidth="1.4" />
    </Icon>
  ),
  "Salary-to-Hourly Calculator": (
    <Icon>
      <path d="M4 7.5h11M11.5 4 15 7.5 11.5 11M20 16.5H9M12.5 13l-3.5 3.5 3.5 3.5" />
      <circle cx="18.5" cy="5" r="2.6" />
      <path d="M18.5 3.6v1.4l1 .6" strokeWidth="1.4" />
    </Icon>
  ),
  "Gross-to-Net Calculator": (
    <Icon>
      <path d="M12 2.5 2.5 7.5 12 12.5 21.5 7.5z" />
      <path d="M2.5 12 12 17l9.5-5M2.5 16.5 12 21.5l9.5-5" />
    </Icon>
  ),
};

const FALLBACK_ICON = (
  <Icon>
    <rect x="5" y="2.5" width="14" height="19" rx="2.5" />
    <path d="M8.5 6.5h7M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5h.01M8.5 18h.01M12 18h.01M15.5 18h.01" />
  </Icon>
);

const CARDS: SuiteCard[] = SUITE_CARDS.map((c) => ({ ...c, icon: ICONS[c.name] ?? FALLBACK_ICON }));

const TABS: { label: "All Calculators" | SuiteCategory; icon: React.ReactNode }[] = [
  {
    label: "All Calculators",
    icon: (
      <Icon className="h-4 w-4">
        <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
        <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
      </Icon>
    ),
  },
  {
    label: "Paycheck & Take-Home",
    icon: (
      <Icon className="h-4 w-4">
        <path d="M20 7.5H5a2 2 0 0 1 0-4h13a1 1 0 0 1 1 1v3" />
        <path d="M3 5.5V19a2 2 0 0 0 2 2h16a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1H5" />
        <path d="M17.5 14.5h.01" strokeWidth="2.4" />
      </Icon>
    ),
  },
  {
    label: "Salary & Hourly",
    icon: (
      <Icon className="h-4 w-4">
        <rect x="5" y="2.5" width="14" height="19" rx="2.5" />
        <path d="M8.5 6.5h7M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5h.01M8.5 18h.01M12 18h.01M15.5 18h.01" />
      </Icon>
    ),
  },
  {
    label: "Overtime & Hours",
    icon: (
      <Icon className="h-4 w-4">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3.5 2" />
      </Icon>
    ),
  },
  {
    label: "Taxes & Deductions",
    icon: (
      <Icon className="h-4 w-4">
        <path d="M19 5 5 19" />
        <circle cx="7" cy="7" r="2.6" />
        <circle cx="17" cy="17" r="2.6" />
      </Icon>
    ),
  },
  {
    label: "Gross vs. Net",
    icon: (
      <Icon className="h-4 w-4">
        <path d="M3 17l5.5-5.5 3.5 3.5L21 6" />
        <path d="M15 6h6v6" />
      </Icon>
    ),
  },
];

/** Every calculator in the directory, for the "See More" expansion. */
export const ALL_CALCULATORS = DIRECTORY_GROUPS.flatMap((g) => g.entries);

function CardTile({ card }: { card: SuiteCard }) {
  return (
    <article className="flex flex-col rounded-[14px] border border-[#e6eaf0] bg-white p-5 shadow-[0_1px_2px_rgba(15,21,36,.05),0_10px_28px_rgba(15,21,36,.05)]">
      <div className="flex items-start justify-between gap-3">
        <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center">
          {card.icon}
        </span>
        {card.badge && (
          <span className="rounded-full bg-[#e4e9fd] px-3 py-1 text-[11px] font-semibold text-[#4f46e5]">
            {card.badge}
          </span>
        )}
      </div>
      <h3 className="mt-4 text-[17px] font-bold leading-6 tracking-tight text-[#0f1524]">{card.name}</h3>
      <p className="mt-1.5 flex-1 text-[13px] leading-6 text-[#4b5563]">{card.desc}</p>
      <ul className="mt-3.5 flex flex-wrap gap-1.5" aria-label="What this calculator covers">
        {card.tags.map((tag) => (
          <li key={tag} className="rounded-full bg-[#f4f6fa] px-2.5 py-1 text-[11px] font-medium text-[#4b5563]">
            {tag}
          </li>
        ))}
      </ul>
      <Link
        href={card.href}
        className="mt-4 block rounded-lg border border-[#e5e7eb] bg-white px-4 py-2.5 text-center text-[13px] font-semibold text-[#4f46e5] transition-colors hover:border-[#4f46e5] hover:bg-[#eef0fe]"
      >
        {card.cta} →
      </Link>
    </article>
  );
}

function DirectoryTile({ name, desc, href }: { name: string; desc: string; href: string }) {
  const icon = ICONS[name] ?? FALLBACK_ICON;
  return (
    <article className="flex flex-col rounded-[14px] border border-[#e6eaf0] bg-white p-5 shadow-[0_1px_2px_rgba(15,21,36,.05),0_10px_28px_rgba(15,21,36,.05)]">
      <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center">
        {icon}
      </span>
      <h3 className="mt-4 text-[17px] font-bold leading-6 tracking-tight text-[#0f1524]">{name}</h3>
      <p className="mt-1.5 flex-1 text-[13px] leading-6 text-[#4b5563]">{desc}</p>
      <Link
        href={href}
        className="mt-4 block rounded-lg border border-[#e5e7eb] bg-white px-4 py-2.5 text-center text-[13px] font-semibold text-[#4f46e5] transition-colors hover:border-[#4f46e5] hover:bg-[#eef0fe]"
      >
        Open Calculator →
      </Link>
    </article>
  );
}

export function CalculatorSuite() {
  const [tab, setTab] = useState<(typeof TABS)[number]["label"]>("All Calculators");
  const [expanded, setExpanded] = useState(false);
  const shown = tab === "All Calculators" ? CARDS : CARDS.filter((c) => c.category === tab);

  return (
    <div className="relative">
      <IconDefs />
      {/* Filter tabs — one pill bar exactly like the screenshot, each tab with its real icon. */}
      <div className="mt-7 flex justify-center">
        <div
          className="inline-flex max-w-full flex-wrap justify-center gap-1 rounded-full bg-[#f4f6fa] p-1"
          role="tablist"
          aria-label="Filter calculators by category"
        >
          {TABS.map((t) => (
            <button
              key={t.label}
              type="button"
              role="tab"
              aria-selected={tab === t.label}
              onClick={() => setTab(t.label)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-semibold transition-all ${
                tab === t.label
                  ? "bg-white text-[#0f1524] shadow-[0_1px_4px_rgba(15,21,36,.12)]"
                  : "text-[#4b5563] hover:text-[#0f1524]"
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((card) => (
          <CardTile key={card.name} card={card} />
        ))}
      </div>
      <p className="mt-5 text-center text-[13px] text-[#4b5563]">
        Showing {shown.length} of {CARDS.length} featured calculators.
      </p>
      {expanded && (
        <div className="mt-9">
          <h3 className="text-center text-xl font-bold tracking-tight text-[#0f1524]">All {DIRECTORY_TOTAL} calculators</h3>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ALL_CALCULATORS.map((entry) => (
              <DirectoryTile key={entry.href} name={entry.name} desc={entry.desc} href={entry.href} />
            ))}
          </div>
        </div>
      )}
      <div className="mt-7 text-center">
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
          className="rounded-full bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] px-7 py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(79,70,229,.35)] transition-opacity hover:opacity-90"
        >
          {expanded ? "Show Less ↑" : "See More — All Calculators ↓"}
        </button>
      </div>
    </div>
  );
}
