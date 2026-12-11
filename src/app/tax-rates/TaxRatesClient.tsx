"use client";

/**
 * /tax-rates — 2026 Income Tax Rates & Brackets.
 *
 * Every figure is the VERIFIED 2026 figure from IRS Rev. Proc. 2025-32
 * (read line-by-line, 10 Dec 2026): brackets in §4.01 Tables 1–4,
 * standard deduction in §4.14, capital-gains thresholds in §4.03.
 * FICA from IRS Topic 751 / Pub. 15 (SS wage base $184,500).
 * State rates only for the modelled Tier A states in the repo engines
 * (NC 3.99%, IN 2.95%, MI 4.25%, CA/VA/SC/OH/MD/MO/OK progressives);
 * every other state is listed as "not modelled yet" — never invented.
 *
 * The screenshots this page is modelled on show STALE 2025 numbers
 * (Single 10% up to $11,850; standard deduction $15,200/$30,400/$22,800;
 * SS wage base $174,900; NC 4.25%). None of those figures appear here.
 */
import { useMemo, useState } from "react";
import Link from "next/link";
import { formatUSD, formatUSD0 } from "@/lib/money";
import {
  LIABILITY_BRACKETS_2026,
  STANDARD_DEDUCTIONS_2026,
  SS_RATE,
  SS_WAGE_BASE_2026,
  SS_MAX_2026,
  MEDICARE_RATE,
  ADDITIONAL_MEDICARE_RATE,
  ADDITIONAL_MEDICARE_WITHHOLDING_THRESHOLD,
  marginalRate,
  progressiveTax,
  type FilingStatus,
} from "@/lib/tax/us-2026";
import { bracketRows } from "@/lib/tax/brackets-display";
import { FaqAccordion } from "@/components/calculator/FaqAccordion";

const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

// Render a rate (e.g. 0.0145) as a clean percent without float artefacts
// (0.0145 * 100 renders as 1.4500000000000002 in JS, 0.009 * 100 as 0.8999…).
const pct = (rate: number): string => String(Number((rate * 100).toFixed(2)));

const STATUS_TABS: { value: FilingStatus; label: string }[] = [
  { value: "single", label: "Single Filers" },
  { value: "married-joint", label: "Married Filing Jointly" },
  { value: "head-of-household", label: "Head of Household" },
  { value: "married-separate", label: "Married Filing Separately" },
];

const STATUS_LABEL: Record<FilingStatus, string> = {
  single: "Single Filers",
  "married-joint": "Married Filing Jointly",
  "head-of-household": "Head of Household",
  "married-separate": "Married Filing Separately",
};

/** Plain-language marginal-impact label per bracket row (top to bottom). */
const IMPACT_LABELS = [
  "Baseline rate",
  "Standard earner",
  "Middle income bracket",
  "Professional earner",
  "Upper bracket",
  "High earner",
  "Maximum marginal rate",
];

type ExplorerTab = "federal" | "deduction" | "fica" | "state" | "capital";

const EXPLORER_TABS: { value: ExplorerTab; label: string }[] = [
  { value: "federal", label: "Federal Income Tax" },
  { value: "deduction", label: "Standard Deduction" },
  { value: "fica", label: "FICA & Payroll Taxes" },
  { value: "state", label: "State Tax Overview" },
  { value: "capital", label: "Capital Gains" },
];

/** Capital-gains maximum-rate thresholds, Rev. Proc. 2025-32 §4.03 (§1(h)). */
const CAPITAL_GAINS: { status: string; zeroUpTo: number; fifteenUpTo: number }[] = [
  { status: "Single", zeroUpTo: 49450, fifteenUpTo: 545500 },
  { status: "Married Filing Jointly", zeroUpTo: 98900, fifteenUpTo: 613700 },
  { status: "Head of Household", zeroUpTo: 66200, fifteenUpTo: 579600 },
  { status: "Married Filing Separately", zeroUpTo: 49450, fifteenUpTo: 306850 },
];

const PROGRESSIVE_STATES: { code: string; name: string; note: string; href: string }[] = [
  { code: "CA", name: "California", note: "Up to 13.3% top marginal (incl. 1% surtax over $1M)", href: "/calculators/california-paycheck" },
  { code: "VA", name: "Virginia", note: "2% / 3% / 5% / 5.75%", href: "/calculators/virginia-paycheck" },
  { code: "SC", name: "South Carolina", note: "Up to 5.21% annual liability", href: "/calculators/south-carolina-paycheck" },
  { code: "OH", name: "Ohio", note: "2.75% over $26,050 (+ $332 base)", href: "/calculators/ohio-paycheck" },
  { code: "MD", name: "Maryland", note: "Up to 4.75% + county tax", href: "/calculators/maryland-paycheck" },
  { code: "MO", name: "Missouri", note: "Top rate 4.7%", href: "/calculators/missouri-paycheck" },
  { code: "OK", name: "Oklahoma", note: "0% / 2.5% / 3.5% / 4.5%", href: "/calculators/oklahoma-paycheck" },
];

const FLAT_STATES: { code: string; name: string; note: string; href: string }[] = [
  { code: "NC", name: "North Carolina", note: "Flat 3.99% (2026)", href: "/calculators/north-carolina-paycheck" },
  { code: "IN", name: "Indiana", note: "Flat 2.95% state rate — county tax extra", href: "/calculators/indiana-paycheck" },
  { code: "MI", name: "Michigan", note: "Flat 4.25%", href: "/calculators/michigan-paycheck" },
];

const ZERO_TAX_STATES = ["TX", "FL", "TN", "WA", "NV", "WY", "AK", "SD", "NH"];

const FAQS = [
  {
    q: "What is the difference between marginal and effective tax rate?",
    a: "Your marginal rate is the rate on your next dollar of taxable income — for a single filer with $85,000 of taxable income in 2026 that is 22%. Your effective rate is your total tax divided by your income: that same $85,000 owes $13,412, an effective rate of 15.8%. Most of your income is taxed at the lower 10% and 12% brackets, so your effective rate is always below your marginal rate.",
  },
  {
    q: "How do pre-tax deductions like 401(k) affect my tax bracket?",
    a: "Pre-tax 401(k) contributions lower the wages your federal tax is figured on, so they can move you into a lower bracket. A single filer earning $75,000 who contributes 6% ($4,500) to a 401(k) has $70,500 of withholding wages instead of $75,000. The contribution is still subject to Social Security and Medicare tax, and it does not change the bracket thresholds themselves — it changes how much of your income sits in each bracket.",
  },
  {
    q: "Are state and local income taxes included in Ceruv calculations?",
    a: "State income tax is included on the state paycheck calculators for California, North Carolina, South Carolina, Indiana, Ohio, Virginia, Michigan, Maryland, Missouri and Oklahoma, and it is $0 for the nine no-income-tax states (Alaska, Florida, Nevada, New Hampshire, South Dakota, Tennessee, Texas, Washington, Wyoming). Every other state — including New York — is not modelled yet, so those results are federal-only and say so. Local (city/county) income taxes are never included.",
  },
];

const cardClass =
  "rounded-[14px] border border-[#e6eaf0] bg-white shadow-[0_1px_2px_rgba(15,21,36,.05),0_10px_28px_rgba(15,21,36,.05)]";

function GradientDefs() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <defs>
        <linearGradient id="taxRatesGrad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6366F1" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function LineIcon({ d, className = "h-5 w-5" }: { d: React.ReactNode; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="url(#taxRatesGrad)"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {d}
    </svg>
  );
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export default function TaxRatesClient() {
  const [tab, setTab] = useState<ExplorerTab>("federal");
  const [status, setStatus] = useState<FilingStatus>("single");
  const [qrcIncome, setQrcIncome] = useState("85000");
  const [qrcStatus, setQrcStatus] = useState<FilingStatus>("single");
  const [exportStatus, setExportStatus] = useState("");

  // Page title comes from the server-component metadata in page.tsx.
  const rows = useMemo(() => bracketRows(status), [status]);

  const qrc = useMemo(() => {
    const income = num(qrcIncome);
    if (income <= 0) return null;
    const brackets = LIABILITY_BRACKETS_2026[qrcStatus];
    const tax = progressiveTax(income, brackets);
    return {
      income,
      tax,
      marginal: marginalRate(income, brackets),
      effective: tax / income,
    };
  }, [qrcIncome, qrcStatus]);

  function handleExportCsv() {
    const header = "Filing status,Tax rate,Taxable income range,Estimated tax owed (formula),Effective marginal impact";
    const lines = rows.map(
      (r, i) =>
        [
          `"${STATUS_LABEL[status]}"`,
          `"${Math.round(r.rate * 100)}%"`,
          `"${r.rangeLabel}"`,
          `"${r.formula}"`,
          `"${IMPACT_LABELS[i] ?? ""}"`,
        ].join(","),
    );
    const csv = [header, ...lines].join("\r\n");
    downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), "ceruv-2026-tax-rates.csv");
    setExportStatus("Table exported as CSV — opens in Excel.");
  }

  function handleDownloadPdf() {
    const printWindow = window.open("", "_blank", "width=800,height=700");
    if (!printWindow) {
      setExportStatus("Please allow pop-ups for this site to download the PDF guide.");
      return;
    }
    const tableRows = rows
      .map(
        (r, i) =>
          `<tr><td style="padding:8px 0;border-bottom:1px solid #e6eaf0;font-weight:700;">${Math.round(r.rate * 100)}%</td><td style="padding:8px 0;border-bottom:1px solid #e6eaf0;">${escapeHtml(r.rangeLabel)}</td><td style="padding:8px 0;border-bottom:1px solid #e6eaf0;">${escapeHtml(r.formula)}</td><td style="padding:8px 0;border-bottom:1px solid #e6eaf0;">${escapeHtml(IMPACT_LABELS[i] ?? "")}</td></tr>`,
      )
      .join("");
    printWindow.document.write(
      `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>2026 Tax Rates — Ceruv</title>` +
        `<style>body{font-family:Arial,Helvetica,sans-serif;color:#0f1524;max-width:680px;margin:48px auto;padding:0 24px;}h1{font-size:26px;}p{color:#4b5563;line-height:1.6;}table{width:100%;border-collapse:collapse;font-size:14px;}th{text-align:left;padding:8px 0;border-bottom:2px solid #0f1524;}</style></head>` +
        `<body><p style="color:#4f46e5;font-weight:700;margin:0;">Ceruv</p><h1>2026 Income Tax Rates &amp; Brackets — ${escapeHtml(STATUS_LABEL[status])}</h1>` +
        `<p>Federal marginal brackets on taxable income, IRS Rev. Proc. 2025-32 §4.01. Standard deduction ${escapeHtml(STATUS_LABEL[status])}: ${formatUSD0(STANDARD_DEDUCTIONS_2026[status])}. Social Security 6.2% to the ${formatUSD0(SS_WAGE_BASE_2026)} wage base; Medicare 1.45% + 0.9% over $200,000 wages.</p>` +
        `<table><thead><tr><th>Tax Rate</th><th>Taxable Income Range</th><th>Estimated Tax Owed (Formula)</th><th>Impact</th></tr></thead><tbody>${tableRows}</tbody></table>` +
        `<p>Estimates only — not tax or legal advice. https://ceruv.com/tax-rates</p></body></html>`,
    );
    printWindow.document.close();
    setExportStatus("PDF guide opened — choose Save as PDF in your browser.");
  }

  function handlePrint() {
    window.print();
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <main className="mx-auto max-w-[1200px] px-5 pb-16 pt-6 md:px-8">
      <GradientDefs />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav aria-label="Breadcrumb" className="text-sm text-[#4b5563]">
        <Link href="/" className="hover:text-[#4f46e5] hover:underline">
          Home
        </Link>
        <span aria-hidden="true" className="mx-2">/</span>
        <Link href="/calculators" className="hover:text-[#4f46e5] hover:underline">
          Calculators
        </Link>
        <span aria-hidden="true" className="mx-2">/</span>
        <span aria-current="page" className="font-semibold text-[#0f1524]">
          Tax Rates
        </span>
      </nav>

      <div className="mt-8 text-center">
        <p className="inline-flex items-center gap-2 rounded-full bg-[#e4e9fd] px-4 py-2 text-[11px] font-bold uppercase tracking-[.14em] text-[#4f46e5]">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="#4f46e5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
            <path d="M20 6 9 17l-5-5" />
          </svg>
          100% Free · Verified for 2026 tax year · Official IRS &amp; state tables
        </p>
        <h1 className="mx-auto mt-5 max-w-[720px] text-[clamp(2rem,4vw,2.9rem)] font-bold leading-[1.08] tracking-[-.03em] text-[#0f1524]">
          2026 Income Tax Rates &amp; Brackets
        </h1>
        <p className="mx-auto mt-4 max-w-[640px] text-base leading-7 text-[#4b5563]">
          Explore up-to-date federal marginal tax brackets, standard deductions, FICA rates, and state income tax
          summaries used in our calculators.
        </p>
      </div>

      {/* Tax Rates Explorer */}
      <section aria-labelledby="explorer-heading" className="mt-12">
        <h2 id="explorer-heading" className="text-2xl font-bold tracking-[-.02em] text-[#0f1524]">
          Tax Rates Explorer
        </h2>
        <div
          className="mt-5 inline-flex max-w-full flex-wrap gap-1 rounded-full bg-[#f4f6fa] p-1"
          role="tablist"
          aria-label="Tax rates explorer"
        >
          {EXPLORER_TABS.map((t) => (
            <button
              key={t.value}
              type="button"
              role="tab"
              aria-selected={tab === t.value}
              onClick={() => setTab(t.value)}
              className={
                tab === t.value
                  ? "whitespace-nowrap rounded-full bg-white px-4 py-2 text-[13px] font-bold text-[#0f1524] shadow-[0_1px_4px_rgba(15,21,36,.12)]"
                  : "whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-semibold text-[#4b5563] hover:text-[#0f1524]"
              }
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "federal" && (
          <div className="mt-7">
            <div className="flex justify-center">
              <div
                className="inline-flex max-w-full flex-wrap justify-center gap-1 rounded-full bg-[#f4f6fa] p-1"
                role="tablist"
                aria-label="Filing status"
              >
                {STATUS_TABS.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    role="tab"
                    aria-selected={status === t.value}
                    onClick={() => setStatus(t.value)}
                    className={
                      status === t.value
                        ? "whitespace-nowrap rounded-full bg-white px-4 py-2 text-[13px] font-bold text-[#0f1524] shadow-[0_1px_4px_rgba(15,21,36,.12)]"
                        : "whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-semibold text-[#4b5563] hover:text-[#0f1524]"
                    }
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
              <div className={`${cardClass} overflow-x-auto`}>
                <h3 className="px-5 pb-1 pt-5 text-base font-bold text-[#0f1524]">
                  Tax Bracket Table ({STATUS_LABEL[status]} - 2026 Tax Year)
                </h3>
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#e6eaf0] bg-[#fafbfc]">
                      <th scope="col" className="px-5 py-3 font-bold">Tax Rate</th>
                      <th scope="col" className="px-5 py-3 font-bold">Taxable Income Range</th>
                      <th scope="col" className="px-5 py-3 font-bold">Estimated Tax Owed (Formula)</th>
                      <th scope="col" className="px-5 py-3 font-bold">Effective Marginal Impact</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r, i) => (
                      <tr key={r.rangeLabel} className="border-b border-[#e6eaf0] last:border-b-0">
                        <td className="px-5 py-3 font-bold tabular-nums">{Math.round(r.rate * 100)}%</td>
                        <td className="px-5 py-3 tabular-nums">{r.rangeLabel}</td>
                        <td className="px-5 py-3 tabular-nums">{r.formula}</td>
                        <td className="px-5 py-3 text-[#4b5563]">{IMPACT_LABELS[i]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="px-5 py-4 text-xs leading-5 text-[#4b5563]">
                  2026 federal brackets on taxable income (IRS Rev. Proc. 2025-32 §4.01). Brackets apply to 2026
                  income; your withholding per paycheck is figured separately under IRS Pub. 15-T.
                </p>
              </div>

              {/* Side cards */}
              <div className="space-y-5">
                <div className={cardClass + " p-5"}>
                  <h3 className="text-base font-bold text-[#0f1524]">Standard Deduction (2026)</h3>
                  <dl className="mt-4 space-y-3 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <dt className="flex items-center gap-2 text-[#4b5563]">
                        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#4f46e5]" /> Single
                      </dt>
                      <dd className="font-bold tabular-nums">{formatUSD0(STANDARD_DEDUCTIONS_2026.single)}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="flex items-center gap-2 text-[#4b5563]">
                        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#4f46e5]" /> Married Joint
                      </dt>
                      <dd className="font-bold tabular-nums">{formatUSD0(STANDARD_DEDUCTIONS_2026["married-joint"])}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="flex items-center gap-2 text-[#4b5563]">
                        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#4f46e5]" /> Head of Household
                      </dt>
                      <dd className="font-bold tabular-nums">{formatUSD0(STANDARD_DEDUCTIONS_2026["head-of-household"])}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="flex items-center gap-2 text-[#4b5563]">
                        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#4f46e5]" /> Married Filing Separately
                      </dt>
                      <dd className="font-bold tabular-nums">{formatUSD0(STANDARD_DEDUCTIONS_2026["married-separate"])}</dd>
                    </div>
                  </dl>
                </div>

                <div className={cardClass + " p-5"}>
                  <h3 className="text-base font-bold text-[#0f1524]">FICA &amp; Payroll Tax Rates</h3>
                  <dl className="mt-4 space-y-3 text-sm">
                    <div className="flex items-start justify-between gap-3">
                      <dt className="text-[#4b5563]">
                        <span className="flex items-center gap-2 font-semibold text-[#0f1524]">
                          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#4f46e5]" /> Social Security
                        </span>
                        <span className="mt-0.5 block text-xs">Wage cap: {formatUSD0(SS_WAGE_BASE_2026)}</span>
                      </dt>
                      <dd className="font-bold tabular-nums">{Math.round(SS_RATE * 1000) / 10}%</dd>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <dt className="text-[#4b5563]">
                        <span className="flex items-center gap-2 font-semibold text-[#0f1524]">
                          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#4f46e5]" /> Medicare
                        </span>
                        <span className="mt-0.5 block text-xs">
                          Additional {pct(ADDITIONAL_MEDICARE_RATE)}% over {formatUSD0(ADDITIONAL_MEDICARE_WITHHOLDING_THRESHOLD)}
                        </span>
                      </dt>
                      <dd className="font-bold tabular-nums">{pct(MEDICARE_RATE)}%</dd>
                    </div>
                  </dl>
                </div>

                <div className={cardClass + " p-5"}>
                  <h3 className="flex items-center gap-2 text-base font-bold text-[#0f1524]">
                    <LineIcon
                      d={
                        <>
                          <circle cx="12" cy="12" r="9" />
                          <path d="m8.5 12.5 2.5 2.5 4.5-5" />
                        </>
                      }
                    />
                    Quick Rate Check
                  </h3>
                  <label htmlFor="qrc-income" className="mt-4 block text-sm font-semibold text-[#0f1524]">
                    Enter Taxable Income
                  </label>
                  <input
                    id="qrc-income"
                    inputMode="decimal"
                    value={qrcIncome}
                    onChange={(e) => setQrcIncome(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#e6eaf0] bg-white px-4 py-3 shadow-sm outline-none transition-shadow focus:border-[#0f1524] focus:ring-2 focus:ring-[#16a34a]"
                  />
                  <label htmlFor="qrc-status" className="mt-3 block text-sm font-semibold text-[#0f1524]">
                    Filing Status
                  </label>
                  <select
                    id="qrc-status"
                    value={qrcStatus}
                    onChange={(e) => setQrcStatus(e.target.value as FilingStatus)}
                    className="mt-1.5 w-full rounded-xl border border-[#e6eaf0] bg-white px-4 py-3 shadow-sm outline-none transition-shadow focus:border-[#0f1524] focus:ring-2 focus:ring-[#16a34a]"
                  >
                    {STATUS_TABS.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                  {qrc ? (
                    <dl className="mt-4 space-y-2 border-t border-[#eef1f6] pt-4 text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-[#4b5563]">Your Marginal Bracket</dt>
                        <dd className="font-bold tabular-nums">{Math.round(qrc.marginal * 100)}%</dd>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-[#4b5563]">Effective Rate</dt>
                        <dd className="font-bold tabular-nums">{(qrc.effective * 100).toFixed(1)}%</dd>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-[#4b5563]">Estimate Tax Owed</dt>
                        <dd className="font-bold tabular-nums">{formatUSD(qrc.tax)}</dd>
                      </div>
                    </dl>
                  ) : (
                    <p role="alert" className="mt-4 text-sm text-red-700">
                      Enter a taxable income above $0.
                    </p>
                  )}
                  <p className="mt-4 text-sm">
                    <Link
                      href="/calculators/paycheck"
                      className="font-semibold text-[#4f46e5] underline underline-offset-2"
                    >
                      View Full Paycheck Breakdown →
                    </Link>
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] px-5 py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(79,70,229,.35)] transition-opacity hover:opacity-90"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                  <path d="M12 3v12m0 0 4-4m-4 4-4-4" />
                  <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
                </svg>
                Download 2026 Tax Rates PDF Guide
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-2 rounded-full border border-[#e6eaf0] bg-white px-5 py-3 text-sm font-semibold text-[#0f1524] shadow-sm transition-colors hover:border-[#4f46e5] hover:text-[#4f46e5]"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                  <path d="M9 13h6M9 17h6" />
                </svg>
                Export Table to Excel
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-2 rounded-full border border-[#e6eaf0] bg-white px-5 py-3 text-sm font-semibold text-[#0f1524] shadow-sm transition-colors hover:border-[#4f46e5] hover:text-[#4f46e5]"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                  <path d="M6 9V2h12v7" />
                  <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                  <path d="M6 14h12v8H6z" />
                </svg>
                Print Rates Sheet
              </button>
            </div>
            <p aria-live="polite" className="mt-3 min-h-5 text-sm text-[#4b5563]">
              {exportStatus}
            </p>
          </div>
        )}

        {tab === "deduction" && (
          <div className={`mt-7 ${cardClass} mx-auto max-w-[860px] overflow-x-auto p-6 md:p-8`}>
            <h3 className="text-lg font-bold text-[#0f1524]">Standard Deduction — Tax Year 2026</h3>
            <p className="mt-2 text-sm leading-7 text-[#4b5563]">
              The standard deduction reduces the income your federal tax is figured on. These are the 2026 amounts
              from IRS Rev. Proc. 2025-32 §4.14.
            </p>
            <table className="mt-5 w-full min-w-[480px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#e6eaf0] bg-[#fafbfc]">
                  <th scope="col" className="px-4 py-3 font-bold">Filing Status</th>
                  <th scope="col" className="px-4 py-3 text-right font-bold">Standard Deduction</th>
                </tr>
              </thead>
              <tbody>
                {(Object.keys(STANDARD_DEDUCTIONS_2026) as FilingStatus[]).map((s) => (
                  <tr key={s} className="border-b border-[#e6eaf0] last:border-b-0">
                    <td className="px-4 py-3">{STATUS_LABEL[s]}</td>
                    <td className="px-4 py-3 text-right font-bold tabular-nums">{formatUSD0(STANDARD_DEDUCTIONS_2026[s])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ul className="mt-5 space-y-2 text-sm leading-7 text-[#4b5563]">
              <li>
                <strong className="text-[#0f1524]">Age 65+ or blind:</strong> an additional $1,650 per condition for
                married filers, and $2,050 per condition for unmarried filers who are not a surviving spouse
                (§4.14(3)).
              </li>
              <li>
                <strong className="text-[#0f1524]">Dependents:</strong> a dependent&apos;s standard deduction cannot
                exceed the greater of $1,350 or $450 plus their earned income (§4.14(2)).
              </li>
              <li>
                <strong className="text-[#0f1524]">Child Tax Credit (2026):</strong> up to $2,200 per qualifying
                child, with up to $1,700 refundable (§4.05).
              </li>
            </ul>
          </div>
        )}

        {tab === "fica" && (
          <div className={`mt-7 ${cardClass} mx-auto max-w-[860px] overflow-x-auto p-6 md:p-8`}>
            <h3 className="text-lg font-bold text-[#0f1524]">FICA &amp; Payroll Taxes — 2026</h3>
            <p className="mt-2 text-sm leading-7 text-[#4b5563]">
              Social Security and Medicare are withheld from wages in addition to federal income tax (IRS Topic 751,
              Pub. 15).
            </p>
            <table className="mt-5 w-full min-w-[480px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#e6eaf0] bg-[#fafbfc]">
                  <th scope="col" className="px-4 py-3 font-bold">Tax</th>
                  <th scope="col" className="px-4 py-3 font-bold">Employee Rate</th>
                  <th scope="col" className="px-4 py-3 font-bold">Applies To</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-[#e6eaf0]">
                  <td className="px-4 py-3 font-semibold">Social Security</td>
                  <td className="px-4 py-3 tabular-nums">{pct(SS_RATE)}%</td>
                  <td className="px-4 py-3">
                    First {formatUSD0(SS_WAGE_BASE_2026)} of wages (max {formatUSD(SS_MAX_2026)} a year)
                  </td>
                </tr>
                <tr className="border-b border-[#e6eaf0]">
                  <td className="px-4 py-3 font-semibold">Medicare</td>
                  <td className="px-4 py-3 tabular-nums">{pct(MEDICARE_RATE)}%</td>
                  <td className="px-4 py-3">All wages, no cap</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold">Additional Medicare Tax</td>
                  <td className="px-4 py-3 tabular-nums">{pct(ADDITIONAL_MEDICARE_RATE)}%</td>
                  <td className="px-4 py-3">
                    Withheld on wages over {formatUSD0(ADDITIONAL_MEDICARE_WITHHOLDING_THRESHOLD)} in the year,
                    any filing status. Actual liability thresholds: Single / Head of Household{" "}
                    {formatUSD0(200000)}, Married Filing Jointly {formatUSD0(250000)} combined, Married Filing
                    Separately {formatUSD0(125000)}.
                  </td>
                </tr>
              </tbody>
            </table>
            <p className="mt-5 text-sm leading-7 text-[#4b5563]">
              Your employer pays a matching 6.2% Social Security and 1.45% Medicare on your wages — that match is
              not deducted from your pay. Once your year-to-date wages pass the {formatUSD0(SS_WAGE_BASE_2026)}{" "}
              Social Security cap, Social Security stops coming out and later paychecks are larger.
            </p>
          </div>
        )}

        {tab === "state" && (
          <div className="mt-7">
            <p className="max-w-[720px] text-sm leading-7 text-[#4b5563]">
              State tax systems used across Ceruv calculators (progressive, flat, or zero tax states). Only states
              with a verified Ceruv state engine are shown with a rate — the rest are listed as not modelled yet
              below.
            </p>
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <div className={cardClass + " p-5"}>
                <h3 className="text-base font-bold text-[#0f1524]">Progressive States (modelled)</h3>
                <ul className="mt-3 space-y-2.5 text-sm">
                  {PROGRESSIVE_STATES.map((s) => (
                    <li key={s.code} className="flex items-baseline justify-between gap-3">
                      <Link href={s.href} className="font-semibold text-[#4f46e5] hover:underline">
                        {s.name} ({s.code})
                      </Link>
                      <span className="text-right text-[#4b5563]">{s.note}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className={cardClass + " p-5"}>
                <h3 className="text-base font-bold text-[#0f1524]">Flat Tax States (modelled)</h3>
                <ul className="mt-3 space-y-2.5 text-sm">
                  {FLAT_STATES.map((s) => (
                    <li key={s.code} className="flex items-baseline justify-between gap-3">
                      <Link href={s.href} className="font-semibold text-[#4f46e5] hover:underline">
                        {s.name} ({s.code})
                      </Link>
                      <span className="text-right text-[#4b5563]">{s.note}</span>
                    </li>
                  ))}
                </ul>
                <h3 className="mt-6 text-base font-bold text-[#0f1524]">Zero Income Tax States</h3>
                <p className="mt-2 text-sm leading-7 text-[#4b5563]">{ZERO_TAX_STATES.join(", ")} — no broad-based tax on wage income.</p>
              </div>
            </div>
            <p className="mt-5 max-w-[720px] text-sm leading-7 text-[#4b5563]">
              <strong className="text-[#0f1524]">Not modelled yet:</strong> New York, New Jersey, Pennsylvania,
              Georgia, Arizona and every other state not listed above. Ceruv shows a federal-only estimate for
              those states and says so, instead of guessing a state rate. State standard deductions vary widely by
              state tax code.
            </p>
          </div>
        )}

        {tab === "capital" && (
          <div className={`mt-7 ${cardClass} mx-auto max-w-[860px] overflow-x-auto p-6 md:p-8`}>
            <h3 className="text-lg font-bold text-[#0f1524]">Capital Gains — 2026 Thresholds</h3>
            <p className="mt-2 text-sm leading-7 text-[#4b5563]">
              Long-term capital gains (assets held over a year) are taxed at 0%, 15% or 20% depending on your
              taxable income. The thresholds below are the §1(h) maximum-rate amounts from IRS Rev. Proc. 2025-32
              §4.03. Short-term gains are taxed as ordinary income at your marginal bracket rate.
            </p>
            <table className="mt-5 w-full min-w-[520px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#e6eaf0] bg-[#fafbfc]">
                  <th scope="col" className="px-4 py-3 font-bold">Filing Status</th>
                  <th scope="col" className="px-4 py-3 text-right font-bold">0% up to</th>
                  <th scope="col" className="px-4 py-3 text-right font-bold">15% up to</th>
                  <th scope="col" className="px-4 py-3 text-right font-bold">20% above</th>
                </tr>
              </thead>
              <tbody>
                {CAPITAL_GAINS.map((r) => (
                  <tr key={r.status} className="border-b border-[#e6eaf0] last:border-b-0">
                    <td className="px-4 py-3 font-semibold">{r.status}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatUSD0(r.zeroUpTo)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatUSD0(r.fifteenUpTo)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">Over {formatUSD0(r.fifteenUpTo)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-5 text-sm leading-7 text-[#4b5563]">
              These thresholds apply to taxable income (after the standard deduction). The 3.8% net investment
              income tax that can apply to high earners is not included here.
            </p>
          </div>
        )}
      </section>

      {/* State Income Tax Summaries */}
      <section aria-labelledby="state-summaries-heading" className="mt-16">
        <h2 id="state-summaries-heading" className="text-2xl font-bold tracking-[-.02em] text-[#0f1524]">
          State Income Tax Summaries
        </h2>
        <p className="mt-2 text-sm leading-7 text-[#4b5563]">
          State tax systems used across Ceruv calculators (progressive, flat, or zero tax states).
        </p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className={cardClass + " p-5"}>
            <h3 className="text-base font-bold text-[#0f1524]">Progressive States</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {PROGRESSIVE_STATES.map((s) => (
                <li key={s.code} className="flex items-baseline justify-between gap-2">
                  <Link href={s.href} className="font-semibold text-[#4f46e5] hover:underline">
                    {s.code}
                  </Link>
                  <span className="text-right text-[#4b5563]">{s.note}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className={cardClass + " p-5"}>
            <h3 className="text-base font-bold text-[#0f1524]">Flat Tax States</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {FLAT_STATES.map((s) => (
                <li key={s.code} className="flex items-baseline justify-between gap-2">
                  <Link href={s.href} className="font-semibold text-[#4f46e5] hover:underline">
                    {s.code}
                  </Link>
                  <span className="text-right text-[#4b5563]">{s.note}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className={cardClass + " p-5"}>
            <h3 className="text-base font-bold text-[#0f1524]">Zero Income Tax States</h3>
            <p className="mt-3 text-sm leading-7 text-[#4b5563]">{ZERO_TAX_STATES.join(", ")}</p>
            <p className="mt-2 text-xs leading-5 text-[#4b5563]">No broad-based tax on wage income.</p>
          </div>
          <div className={cardClass + " p-5"}>
            <h3 className="text-base font-bold text-[#0f1524]">State Standard Deductions</h3>
            <p className="mt-3 text-sm leading-7 text-[#4b5563]">
              Varies widely by state tax code — each state calculator applies its own state&apos;s rules.
            </p>
            <p className="mt-2 text-xs leading-5 text-[#4b5563]">
              New York and all other unlisted states are not modelled yet — Ceruv shows a federal-only estimate
              for them.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section aria-labelledby="tax-faq-heading" className="mt-16">
        <p className="text-center text-[10px] font-black uppercase tracking-[.22em] text-[#4f46e5]">
          Frequently asked tax questions
        </p>
        <h2
          id="tax-faq-heading"
          className="mt-4 text-center text-[1.9rem] font-semibold tracking-[-.03em] text-[#0f1524]"
        >
          Frequently Asked Tax Questions
        </h2>
        <FaqAccordion items={FAQS} />
        <p className="mx-auto mt-8 max-w-[860px] text-center text-xs leading-5 text-[#4b5563]">
          Sources: IRS Rev. Proc. 2025-32 (§4.01 tax rate tables, §4.03 capital gains, §4.05 child tax credit,
          §4.14 standard deduction), IRS IR-2025-103, IRS Topic 751 (Social Security and Medicare withholding).
          Estimates only — not tax or legal advice.
        </p>
      </section>
    </main>
  );
}
