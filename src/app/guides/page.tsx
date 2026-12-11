import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Guides & Educational Resources",
  description:
    "Short, sourced guides to paychecks, gross vs net pay, and overtime rules — built on verified 2026 US tax and payroll rules. Free, no sign-up.",
  alternates: { canonical: "https://ceruv.com/guides" },
};

const CATEGORIES = [
  "All Guides",
  "Paycheck Basics",
  "Taxes & Withholding",
  "Overtime & Hours",
  "Deductions & Benefits",
  "Salary & Offers",
] as const;

type Category = (typeof CATEGORIES)[number];

type Guide = {
  href: string;
  title: string;
  desc: string;
  category: Category;
  readTime: string;
  keywords: string;
  icon: React.ReactElement;
};

function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 64 64" className="h-16 w-16" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="guideIconGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6366F1" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
      <g stroke="url(#guideIconGrad)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </g>
    </svg>
  );
}

const GUIDES: Guide[] = [
  {
    href: "/guides/understanding-paychecks",
    title: "Understanding Your Paycheck: A Line-by-Line Breakdown of Gross Pay, Taxes & Deductions",
    desc: "What every line on your pay stub means — gross pay, federal withholding, FICA and pre-tax deductions, on verified 2026 rules.",
    category: "Paycheck Basics",
    readTime: "3 min read",
    keywords: "paycheck pay stub gross deductions fica withholding 401k",
    icon: (
      <Icon>
        <rect x="10" y="14" width="44" height="36" rx="3" />
        <path d="M10 22h44M18 30h10M18 38h14" />
        <circle cx="44" cy="40" r="6" />
        <path d="M44 37v6M42 40h4" />
      </Icon>
    ),
  },
  {
    href: "/guides/gross-vs-net-pay",
    title: "Gross Pay vs. Net Pay: What You Actually Keep",
    desc: "Why the salary on your offer letter is not the number your budget runs on — with a worked 2026 example from the Ceruv engine.",
    category: "Paycheck Basics",
    readTime: "4 min read",
    keywords: "gross net take-home salary offer letter taxes deductions",
    icon: (
      <Icon>
        <rect x="8" y="20" width="24" height="26" rx="3" />
        <path d="M20 26v14M16 33h8" />
        <path d="M32 46L52 20" />
        <circle cx="48" cy="30" r="9" />
        <path d="M48 26v8M44 30h8" />
      </Icon>
    ),
  },
  {
    href: "/guides/overtime-pay-rules",
    title: "Overtime Pay Rules: Time-and-a-Half & Double-Time",
    desc: "Time-and-a-half, double time, the FLSA 40-hour week, California daily overtime, and the 2026 overtime deduction at filing.",
    category: "Overtime & Hours",
    readTime: "3 min read",
    keywords: "overtime flsa time-and-a-half double time california 40 hour week",
    icon: (
      <Icon>
        <circle cx="22" cy="32" r="14" />
        <path d="M22 22v10l7 4" />
        <circle cx="46" cy="32" r="14" />
        <path d="M46 22v10l7 4" />
      </Icon>
    ),
  },
];

const FLOW = [
  { label: "Gross Pay", value: "$3,846.15", note: "$100,000 salary · biweekly · Single", highlight: false },
  { label: "Pre-Tax Deductions", value: "−$230.77", note: "6% 401(k)", highlight: false },
  { label: "Taxes & Withholdings", value: "−$750.00", note: "Federal $455.77 · Social Security $238.46 · Medicare $55.77", highlight: false },
  { label: "Estimated Net Take-Home Pay", value: "$2,865.38", note: "Federal only — no state tax in this example", highlight: true },
];

function GuideCard({ g }: { g: Guide }) {
  return (
    <article className="flex flex-col rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)]">
      <div className="flex h-20 items-center justify-center rounded-[10px] bg-[#F4F6FA]">{g.icon}</div>
      <h3 className="mt-5 text-lg font-bold leading-7 text-[#0F1524]">
        <Link href={g.href} className="hover:text-[#4F46E5]">
          {g.title}
        </Link>
      </h3>
      <p className="mt-2 flex-1 text-sm leading-6 text-[#4B5563]">{g.desc}</p>
      <p className="mt-4 text-xs font-semibold text-[#4B5563]">
        {g.category} · {g.readTime}
      </p>
      <Link href={g.href} className="mt-3 text-sm font-bold text-[#4F46E5]">
        Read the guide →
      </Link>
    </article>
  );
}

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
      "name": "Guides & Educational Resources",
      "item": "https://ceruv.com/guides"
    }
  ]
};

export default async function GuidesIndex({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; cat?: string | string[] }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q : "";
  const rawCat = typeof params.cat === "string" ? params.cat : "All Guides";
  const category: Category = (CATEGORIES as readonly string[]).includes(rawCat) ? (rawCat as Category) : "All Guides";

  const q = query.trim().toLowerCase();
  const filtered = GUIDES.filter(
    (g) =>
      (category === "All Guides" || g.category === category) &&
      (!q || `${g.title} ${g.desc} ${g.keywords}`.toLowerCase().includes(q)),
  );
  const fundamentals = filtered.filter((g) => g.category === "Paycheck Basics");
  const taxesOvertime = filtered.filter((g) => g.category !== "Paycheck Basics");

  const pillHref = (c: Category) => {
    const p = new URLSearchParams();
    if (q) p.set("q", query.trim());
    if (c !== "All Guides") p.set("cat", c);
    const s = p.toString();
    return s ? `/guides?${s}` : "/guides";
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    <main className="bg-[#F3F7FB]">
      <div className="mx-auto max-w-[1200px] px-5 py-10 md:px-8 md:py-14">
        <nav aria-label="Breadcrumb" className="text-sm text-[#4B5563]">
          <Link href="/" className="hover:text-[#4F46E5]">
            Home
          </Link>
          <span className="mx-2 text-[#9AA3B2]">/</span>
          <span className="font-semibold text-[#0F1524]">Guides</span>
        </nav>

        <div className="mt-8 text-center">
          <p className="inline-block rounded-full bg-[#E4E9FD] px-4 py-1.5 text-[11px] font-bold uppercase tracking-[.14em] text-[#4F46E5]">
            Financial Guides &amp; Payroll Resources
          </p>
          <h1 className="mx-auto mt-5 max-w-[720px] text-4xl font-bold leading-[1.08] tracking-[-.03em] text-[#0F1524] md:text-[2.75rem]">
            Clear Guides to Understand Your Pay &amp; Taxes
          </h1>
          <p className="mx-auto mt-4 max-w-[640px] text-base leading-7 text-[#4B5563]">
            Instant, authoritative, and completely free guides to understanding your paycheck, tax withholdings,
            overtime rules, deductions, and financial planning. No login, no sign-up, no hidden fees.
          </p>
        </div>

        <form method="get" action="/guides" role="search" className="mx-auto mt-8 max-w-[560px]">
          <label htmlFor="guide-search" className="sr-only">
            Search guides
          </label>
          <div className="flex items-center gap-2 rounded-full border border-[#E6EAF0] bg-white px-4 py-3 shadow-[0_1px_3px_rgba(15,21,36,0.05)]">
            <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="#4B5563" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <input
              id="guide-search"
              name="q"
              type="search"
              defaultValue={query}
              placeholder="Search guides, topics, terms..."
              className="w-full bg-transparent text-sm text-[#0F1524] outline-none placeholder:text-[#9AA3B2]"
            />
            {category !== "All Guides" && <input type="hidden" name="cat" value={category} />}
            <button
              type="submit"
              className="shrink-0 rounded-full bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] px-4 py-1.5 text-sm font-bold text-white"
            >
              Search
            </button>
          </div>
        </form>

        <div className="mt-6 flex flex-wrap justify-center gap-2" role="group" aria-label="Filter guides by category">
          {CATEGORIES.map((c) => (
            <Link
              key={c}
              href={pillHref(c)}
              aria-current={category === c ? "true" : undefined}
              className={
                category === c
                  ? "rounded-full bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] px-4 py-2 text-sm font-bold text-white shadow-[0_8px_20px_rgba(79,70,229,.35)]"
                  : "rounded-full border border-[#E6EAF0] bg-white px-4 py-2 text-sm font-semibold text-[#4B5563] hover:border-[#4F46E5] hover:text-[#4F46E5]"
              }
            >
              {c}
            </Link>
          ))}
        </div>

        {/* Featured guide */}
        <section aria-label="Featured guide" className="mt-10">
          <div className="rounded-[14px] border border-[#E6EAF0] bg-white p-6 shadow-[0_1px_3px_rgba(15,21,36,0.05)] md:p-8">
            <div className="grid gap-8 md:grid-cols-2 md:items-center">
              <div>
                <p className="inline-block rounded-full bg-[#E4E9FD] px-3 py-1 text-[10px] font-bold uppercase tracking-[.14em] text-[#4F46E5]">
                  Featured Guide · Updated 2026
                </p>
                <h2 className="mt-4 text-2xl font-bold leading-8 text-[#0F1524]">
                  Understanding Your Paycheck: A Line-by-Line Breakdown of Gross Pay, Taxes &amp; Deductions
                </h2>
                <p className="mt-3 text-sm leading-6 text-[#4B5563]">
                  Instant, authoritative, and completely free guides to understanding your paycheck, tax
                  withholdings, overtime rules, deductions, and financial planning.
                </p>
                <p className="mt-3 text-xs font-semibold text-[#4B5563]">3 min read · Verified for 2026</p>
                <Link
                  href="/guides/understanding-paychecks"
                  className="mt-5 inline-block rounded-full bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] px-5 py-2.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(79,70,229,.35)] transition-opacity hover:opacity-90"
                >
                  Read Complete Guide →
                </Link>
              </div>
              <div aria-label="Worked example: $100,000 salary, biweekly, single, 6% 401(k)">
                <ol className="space-y-2">
                  {FLOW.map((step, i) => (
                    <li key={step.label} className="flex items-center gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E4E9FD] text-xs font-bold text-[#4F46E5]">
                        {i + 1}
                      </span>
                      <div
                        className={
                          step.highlight
                            ? "flex flex-1 items-center justify-between gap-3 rounded-[10px] bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] px-4 py-3 text-white shadow-[0_8px_20px_rgba(79,70,229,.35)]"
                            : "flex flex-1 items-center justify-between gap-3 rounded-[10px] border border-[#E6EAF0] bg-[#F4F6FA] px-4 py-3"
                        }
                      >
                        <span>
                          <span className="block text-sm font-bold">{step.label}</span>
                          <span className={step.highlight ? "block text-xs text-white/80" : "block text-xs text-[#4B5563]"}>
                            {step.note}
                          </span>
                        </span>
                        <span className="shrink-0 text-base font-bold">{step.value}</span>
                      </div>
                    </li>
                  ))}
                </ol>
                <p className="mt-3 text-center text-xs leading-5 text-[#4B5563]">
                  Worked example computed with the Ceruv 2026 engine (us-2026.1) — $100,000 salary, biweekly,
                  Single, 6% 401(k), federal only.
                </p>
              </div>
            </div>
          </div>
        </section>

        {filtered.length === 0 ? (
          <p className="mt-12 rounded-[14px] border border-[#E6EAF0] bg-white p-8 text-center text-sm leading-6 text-[#4B5563]">
            No guides match that search or category yet.{" "}
            <Link href="/guides" className="font-semibold text-[#4F46E5]">
              Browse all guides →
            </Link>
          </p>
        ) : (
          <>
            {fundamentals.length > 0 && (
              <section aria-label="Paycheck and salary fundamentals" className="mt-12">
                <h2 className="text-2xl font-bold tracking-[-.02em] text-[#0F1524]">Paycheck &amp; Salary Fundamentals</h2>
                <p className="mt-2 text-sm leading-6 text-[#4B5563]">
                  Concise paycheck and salary explainers to help you read your pay stub and understand every line.
                </p>
                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  {fundamentals.map((g) => (
                    <GuideCard key={g.href} g={g} />
                  ))}
                </div>
              </section>
            )}
            {taxesOvertime.length > 0 && (
              <section aria-label="Taxes, overtime and deductions" className="mt-12">
                <h2 className="text-2xl font-bold tracking-[-.02em] text-[#0F1524]">Taxes, Overtime &amp; Deductions</h2>
                <p className="mt-2 text-sm leading-6 text-[#4B5563]">
                  How overtime, withholding and deductions change what lands in your bank account.
                </p>
                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  {taxesOvertime.map((g) => (
                    <GuideCard key={g.href} g={g} />
                  ))}
                </div>
              </section>
            )}
            <p className="mt-8 text-center text-sm text-[#4B5563]">
              Three guides published so far — each one verified against 2026 rules and official sources.
            </p>
          </>
        )}

        {/* CTA banner */}
        <section aria-label="Put these guides into action" className="mt-12">
          <div className="rounded-[14px] border border-[#E6EAF0] bg-white p-8 text-center shadow-[0_1px_3px_rgba(15,21,36,0.05)] md:p-10">
            <h2 className="text-2xl font-bold tracking-[-.02em] text-[#0F1524]">Put These Guides Into Action</h2>
            <p className="mx-auto mt-3 max-w-[560px] text-sm leading-6 text-[#4B5563]">
              Calculate your exact take-home pay, overtime, or compare job offers instantly. Free forever, no
              registration needed.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/calculators/paycheck"
                className="rounded-full bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] px-6 py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(79,70,229,.35)] transition-opacity hover:opacity-90"
              >
                Paycheck Calculator →
              </Link>
              <Link
                href="/calculators/overtime"
                className="rounded-full border border-[#E6EAF0] bg-white px-6 py-3 text-sm font-semibold text-[#0F1524] hover:border-[#4F46E5] hover:text-[#4F46E5]"
              >
                Overtime Calculator →
              </Link>
              <Link
                href="/calculators/compare"
                className="rounded-full border border-[#E6EAF0] bg-white px-6 py-3 text-sm font-semibold text-[#0F1524] hover:border-[#4F46E5] hover:text-[#4F46E5]"
              >
                Compare Offers →
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
    </>
  );
}