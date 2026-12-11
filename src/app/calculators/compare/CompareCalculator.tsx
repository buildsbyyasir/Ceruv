"use client";

/**
 * /calculators/compare — Compare Job Offers & Salaries.
 *
 * Every figure is computed live by the real 2026 engines — never
 * hard-coded. Federal withholding/FICA come from the shared US engine
 * (us-2026.1, IRS Pub. 15-T); state tax comes from that state's own
 * verified Tier A engine where one exists (CA, NC, SC, IN, OH, VA, MI,
 * MD, MO, OK, TN). No-income-tax states are $0. Every other state is
 * federal-only and flagged "not modelled yet" — the comparison never
 * invents a state tax figure.
 *
 * Defaults (verified): Offer A $75,000 Single Texas → $5,132.70/mo;
 * Offer B $85,000 Single Texas → $5,718.95/mo; difference +$586.25/mo
 * (+11.4%). Monthly figures are the engine's monthly-paycheck result;
 * annual figures are computed annually, so the two can differ by a few
 * cents over the year (the engine's documented per-paycheck rounding).
 *
 * The screenshot this page is modelled on shows mock inputs
 * ($92,000, $3,000/$5,000 bonuses, 6% 401(k)) and mock results
 * (+$11,587) — those are the mock's numbers, not the engine defaults,
 * and do not appear here.
 */
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { formatUSD, formatUSD0, FREQUENCY_LABELS, PERIODS_PER_YEAR, roundToCents, type Frequency } from "@/lib/money";
import { calculatePaycheck, US_STATE_NAMES } from "@/lib/tax/engine";
import { ficaAnnual, type FilingStatus } from "@/lib/tax/us-2026";
import {
  northCarolinaPaycheck,
  tennesseePaycheck,
  southCarolinaPaycheck,
  indianaPaycheck,
  ohioPaycheck,
  virginiaPaycheck,
} from "@/lib/tax/us-states-a";
import {
  calculateCaliforniaPaycheck,
  calculateMichiganPaycheck,
  calculateMarylandPaycheck,
  calculateMissouriPaycheck,
  calculateOklahomaPaycheck,
} from "@/lib/tax/us-states-b";
import { inputClass, selectClass } from "@/components/calculator/CalculatorShell";

const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

const STATUS_OPTIONS: { value: FilingStatus; label: string }[] = [
  { value: "single", label: "Single" },
  { value: "married-joint", label: "Married filing jointly" },
  { value: "head-of-household", label: "Head of household" },
  { value: "married-separate", label: "Married filing separately" },
];

const FREQUENCIES: Frequency[] = ["weekly", "biweekly", "semimonthly", "monthly"];

const STATE_CODES = Object.keys(US_STATE_NAMES).sort((a, b) =>
  US_STATE_NAMES[a].localeCompare(US_STATE_NAMES[b]),
);

/**
 * Normalized state-engine result — the two state modules return different
 * shapes (us-states-a has stateTaxKind; us-states-b has stateTaxLabel and a
 * liability-based Additional Medicare line, which is what its net deducts).
 * Each adapter maps its engine onto this common shape.
 */
interface NormalizedStateResult {
  federalWithholdingAnnual: number;
  stateTaxAnnual: number;
  socialSecurityAnnual: number;
  medicareAnnual: number;
  additionalMedicareAnnual: number;
  netAnnual: number;
  netPerPeriod: number;
  stateNote: string | null;
}

interface StateEngineInput {
  grossAnnual: number;
  frequency: Frequency;
  status: FilingStatus;
  preTax401kAnnual: number;
}

function normA(r: {
  federalWithholdingAnnual: number;
  stateTaxAnnual: number;
  socialSecurityAnnual: number;
  medicareAnnual: number;
  additionalMedicareAnnual: number;
  netAnnual: number;
  netPerPeriod: number;
  stateTaxKind: "withholding" | "liability";
}): NormalizedStateResult {
  return {
    federalWithholdingAnnual: r.federalWithholdingAnnual,
    stateTaxAnnual: r.stateTaxAnnual,
    socialSecurityAnnual: r.socialSecurityAnnual,
    medicareAnnual: r.medicareAnnual,
    additionalMedicareAnnual: r.additionalMedicareAnnual,
    netAnnual: r.netAnnual,
    netPerPeriod: r.netPerPeriod,
    stateNote:
      r.stateTaxKind === "liability"
        ? "State figure is the annual liability."
        : "State figure is per-paycheck withholding.",
  };
}

function normB(
  r: {
    federalWithholdingAnnual: number;
    stateTaxAnnual: number;
    socialSecurityAnnual: number;
    medicareAnnual: number;
    additionalMedicareAnnual: number;
    netAnnual: number;
    netPerPeriod: number;
  },
  stateNote: string,
): NormalizedStateResult {
  return {
    federalWithholdingAnnual: r.federalWithholdingAnnual,
    stateTaxAnnual: r.stateTaxAnnual,
    socialSecurityAnnual: r.socialSecurityAnnual,
    medicareAnnual: r.medicareAnnual,
    additionalMedicareAnnual: r.additionalMedicareAnnual,
    netAnnual: r.netAnnual,
    netPerPeriod: r.netPerPeriod,
    stateNote,
  };
}

const MODELLED_STATE_FNS: Record<string, (input: StateEngineInput) => NormalizedStateResult> = {
  CA: (input) =>
    normB(
      calculateCaliforniaPaycheck({ ...input, preTaxAnnual: input.preTax401kAnnual }),
      "California income tax (annual liability).",
    ),
  NC: (input) => normA(northCarolinaPaycheck(input)),
  SC: (input) => normA(southCarolinaPaycheck(input)),
  IN: (input) => ({
    ...normA(indianaPaycheck(input)),
    stateNote: "Indiana state tax only — county tax not included.",
  }),
  OH: (input) => normA(ohioPaycheck(input)),
  VA: (input) => normA(virginiaPaycheck(input)),
  MI: (input) =>
    normB(
      calculateMichiganPaycheck({ ...input, preTaxAnnual: input.preTax401kAnnual }),
      "Michigan income tax (4.25% flat).",
    ),
  MD: (input) =>
    normB(
      calculateMarylandPaycheck({ ...input, preTaxAnnual: input.preTax401kAnnual }),
      "Maryland state income tax (annual liability) — county tax not included.",
    ),
  MO: (input) =>
    normB(
      calculateMissouriPaycheck({ ...input, preTaxAnnual: input.preTax401kAnnual }),
      "Missouri income tax (withholding — DOR formula).",
    ),
  OK: (input) =>
    normB(
      calculateOklahomaPaycheck({ ...input, preTaxAnnual: input.preTax401kAnnual }),
      "Oklahoma income tax (withholding — OW-2).",
    ),
  TN: (input) => normA(tennesseePaycheck(input)),
};

interface OfferForm {
  role: string;
  payType: "salary" | "hourly";
  base: string;
  frequency: Frequency;
  status: FilingStatus;
  stateCode: string;
  bonus: string;
  k401Pct: string;
  matchPct: string;
  healthMonthly: string;
}

const DEFAULT_A: OfferForm = {
  role: "Current Role",
  payType: "salary",
  base: "75000",
  frequency: "biweekly",
  status: "single",
  stateCode: "TX",
  bonus: "0",
  k401Pct: "0",
  matchPct: "0",
  healthMonthly: "0",
};

const DEFAULT_B: OfferForm = {
  role: "New Role",
  payType: "salary",
  base: "85000",
  frequency: "biweekly",
  status: "single",
  stateCode: "TX",
  bonus: "0",
  k401Pct: "0",
  matchPct: "0",
  healthMonthly: "0",
};

export interface OfferResult {
  baseAnnual: number;
  bonusAnnual: number;
  grossAnnual: number;
  k401Annual: number;
  matchAnnual: number;
  healthAnnual: number;
  federalAnnual: number;
  stateAnnual: number;
  ficaAnnual: number;
  taxesAnnual: number;
  netAnnual: number;
  netPerPeriod: number;
  netMonthly: number;
  stateStatus: "modelled" | "no-tax" | "not-modelled";
  stateName: string;
  stateNote: string | null;
}

/**
 * One offer through the real engines at one pay frequency. The bonus is
 * included in gross and withheld on the aggregate basis (added to regular
 * wages); an employer may instead withhold a bonus at the flat 22%
 * supplemental rate — the annual liability is the same either way.
 * The 401(k) % is of base salary; the employer match is capped at the
 * employee's own contribution. Health premiums are deducted after tax.
 */
function computeOffer(form: OfferForm, frequency: Frequency): OfferResult | null {
  const baseAnnual =
    form.payType === "hourly" ? roundToCents(num(form.base) * 2080) : num(form.base);
  const bonusAnnual = num(form.bonus);
  const grossAnnual = roundToCents(baseAnnual + bonusAnnual);
  if (grossAnnual <= 0) return null;
  const k401Annual = roundToCents(baseAnnual * (num(form.k401Pct) / 100));
  const matchAnnual = roundToCents(
    Math.min(baseAnnual * (num(form.matchPct) / 100), k401Annual),
  );
  const healthAnnual = roundToCents(num(form.healthMonthly) * 12);
  const periods = PERIODS_PER_YEAR[frequency];
  const code = form.stateCode.toUpperCase();
  const stateName = US_STATE_NAMES[code] ?? code;

  let federalAnnual: number;
  let stateAnnual: number;
  let fica: number;
  let netAnnual: number;
  let netPerPeriod: number;
  let stateStatus: OfferResult["stateStatus"];
  let stateNote: string | null = null;

  const stateFn = MODELLED_STATE_FNS[code];
  if (stateFn) {
    const r = stateFn({
      grossAnnual,
      frequency,
      status: form.status,
      preTax401kAnnual: k401Annual,
    });
    federalAnnual = r.federalWithholdingAnnual;
    stateAnnual = r.stateTaxAnnual;
    fica = roundToCents(r.socialSecurityAnnual + r.medicareAnnual + r.additionalMedicareAnnual);
    netAnnual = r.netAnnual;
    netPerPeriod = r.netPerPeriod;
    stateStatus = "modelled";
    stateNote = r.stateNote;
  } else {
    const r = calculatePaycheck({
      countryCode: "US",
      taxYear: 2026,
      filingStatus: form.status,
      annualGross: grossAnnual,
      frequency,
      stateCode: code,
      preTax401kAnnual: k401Annual,
    });
    federalAnnual = r.annualWithholding;
    stateAnnual = 0;
    fica = ficaAnnual(grossAnnual).total;
    netAnnual = r.netAnnual;
    netPerPeriod = r.netPerPeriod;
    stateStatus = r.state.status === "no-income-tax" ? "no-tax" : "not-modelled";
    if (stateStatus === "not-modelled") {
      stateNote = `${stateName} state tax is not modelled yet — federal estimate only.`;
    }
  }

  // Health premiums come out after tax.
  const finalNetAnnual = roundToCents(netAnnual - healthAnnual);
  const finalNetPerPeriod = roundToCents(netPerPeriod - healthAnnual / periods);

  return {
    baseAnnual,
    bonusAnnual,
    grossAnnual,
    k401Annual,
    matchAnnual,
    healthAnnual,
    federalAnnual,
    stateAnnual,
    ficaAnnual: fica,
    taxesAnnual: roundToCents(federalAnnual + stateAnnual + fica),
    netAnnual: finalNetAnnual,
    netPerPeriod: finalNetPerPeriod,
    netMonthly: 0, // filled by the caller from the monthly-frequency run
    stateStatus,
    stateName,
    stateNote,
  };
}

/** Monthly take-home from the engine's monthly-paycheck run. */
function monthlyNet(form: OfferForm): number | null {
  const r = computeOffer(form, "monthly");
  return r ? r.netPerPeriod : null;
}

const cardClass =
  "rounded-[14px] border border-[#e6eaf0] bg-white shadow-[0_1px_2px_rgba(15,21,36,.05),0_10px_28px_rgba(15,21,36,.05)]";

function GradientDefs() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <defs>
        <linearGradient id="compareGrad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6366F1" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function LineIcon({ d, className = "h-6 w-6" }: { d: React.ReactNode; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="url(#compareGrad)"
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

function fmtSigned(value: number): string {
  return `${value >= 0 ? "+" : "−"}${formatUSD(Math.abs(value))}`;
}

function OfferCard(props: {
  title: string;
  subtitle: string;
  icon: "briefcase" | "star";
  form: OfferForm;
  setForm: (f: OfferForm) => void;
  result: OfferResult | null;
  idPrefix: string;
}) {
  const { title, subtitle, icon, form, setForm, result, idPrefix } = props;
  const set = (patch: Partial<OfferForm>) => setForm({ ...form, ...patch });
  return (
    <article className={`${cardClass} p-5 md:p-6`}>
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eef0fe]">
          <LineIcon
            d={
              icon === "briefcase" ? (
                <>
                  <rect x="2.5" y="7" width="19" height="13.5" rx="2.5" />
                  <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                </>
              ) : (
                <path d="M12 2.5 14.6 8.6l6.7.7-5 4.5 1.4 6.6L12 17l-5.7 3.4 1.4-6.6-5-4.5 6.7-.7z" />
              )
            }
          />
        </span>
        <div>
          <p className="text-[11px] font-semibold text-[#4b5563]">{subtitle}</p>
          <h3 className="text-lg font-bold leading-6 tracking-tight text-[#0f1524]">{title}</h3>
        </div>
      </div>

      <div className="mt-5 space-y-4 text-sm">
        <div>
          <label htmlFor={`${idPrefix}-role`} className="mb-1.5 block font-semibold text-[#0f1524]">
            Role
          </label>
          <input
            id={`${idPrefix}-role`}
            value={form.role}
            onChange={(e) => set({ role: e.target.value })}
            className={inputClass}
            placeholder="e.g. Software Engineer"
          />
        </div>

        <div>
          <span className="mb-1.5 block font-semibold text-[#0f1524]">Pay Type</span>
          <div className="grid grid-cols-2 gap-1 rounded-full bg-[#f4f6fa] p-1" role="group" aria-label="Pay type">
            {(["salary", "hourly"] as const).map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={form.payType === t}
                onClick={() => set({ payType: t })}
                className={
                  form.payType === t
                    ? "rounded-full bg-white px-3 py-2 text-[13px] font-bold text-[#0f1524] shadow-[0_1px_4px_rgba(15,21,36,.12)]"
                    : "rounded-full px-3 py-2 text-[13px] font-semibold text-[#4b5563] hover:text-[#0f1524]"
                }
              >
                {t === "salary" ? "Salary" : "Hourly"}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor={`${idPrefix}-base`} className="mb-1.5 block font-semibold text-[#0f1524]">
            {form.payType === "salary" ? "Base Salary" : "Hourly Rate"}
          </label>
          <div className="relative">
            <input
              id={`${idPrefix}-base`}
              inputMode="decimal"
              value={form.base}
              onChange={(e) => set({ base: e.target.value })}
              className={`${inputClass} pr-16`}
            />
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-[#4b5563]">
              / {form.payType === "salary" ? "Year" : "Hour"}
            </span>
          </div>
          {form.payType === "hourly" && (
            <p className="mt-1.5 text-xs leading-5 text-[#4b5563]">Annualised at 40 hrs/week × 52 weeks.</p>
          )}
        </div>

        <div>
          <label htmlFor={`${idPrefix}-frequency`} className="mb-1.5 block font-semibold text-[#0f1524]">
            Pay Frequency
          </label>
          <select
            id={`${idPrefix}-frequency`}
            value={form.frequency}
            onChange={(e) => set({ frequency: e.target.value as Frequency })}
            className={selectClass}
          >
            {FREQUENCIES.map((f) => (
              <option key={f} value={f}>
                {FREQUENCY_LABELS[f]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={`${idPrefix}-status`} className="mb-1.5 block font-semibold text-[#0f1524]">
            Filing Status
          </label>
          <select
            id={`${idPrefix}-status`}
            value={form.status}
            onChange={(e) => set({ status: e.target.value as FilingStatus })}
            className={selectClass}
          >
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={`${idPrefix}-state`} className="mb-1.5 block font-semibold text-[#0f1524]">
            State
          </label>
          <select
            id={`${idPrefix}-state`}
            value={form.stateCode}
            onChange={(e) => set({ stateCode: e.target.value })}
            className={selectClass}
          >
            {STATE_CODES.map((code) => (
              <option key={code} value={code}>
                {US_STATE_NAMES[code]}
              </option>
            ))}
          </select>
          {result?.stateStatus === "not-modelled" && (
            <p className="mt-1.5 text-xs leading-5 text-[#4b5563]">
              {result.stateName} state tax is not modelled yet — this is a federal-only estimate.
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`${idPrefix}-bonus`} className="mb-1.5 block font-semibold text-[#0f1524]">
            Annual Bonus
          </label>
          <div className="relative">
            <input
              id={`${idPrefix}-bonus`}
              inputMode="decimal"
              value={form.bonus}
              onChange={(e) => set({ bonus: e.target.value })}
              className={`${inputClass} pr-16`}
            />
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-[#4b5563]">
              / Year
            </span>
          </div>
        </div>

        <div>
          <label htmlFor={`${idPrefix}-k401`} className="mb-1.5 block font-semibold text-[#0f1524]">
            401(k) Contribution
          </label>
          <div className="relative">
            <input
              id={`${idPrefix}-k401`}
              inputMode="decimal"
              value={form.k401Pct}
              onChange={(e) => set({ k401Pct: e.target.value })}
              className={`${inputClass} pr-10`}
            />
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-[#4b5563]">
              %
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-5 text-[#4b5563]">
            Company match:{" "}
            <span className="inline-flex items-center gap-1">
              <input
                aria-label="Company 401(k) match percent"
                inputMode="decimal"
                value={form.matchPct}
                onChange={(e) => set({ matchPct: e.target.value })}
                className="w-14 rounded-lg border border-[#e6eaf0] px-2 py-1 text-right text-xs font-semibold"
              />
              %
            </span>{" "}
            of base salary, capped at your contribution.
          </p>
        </div>

        <div>
          <label htmlFor={`${idPrefix}-health`} className="mb-1.5 block font-semibold text-[#0f1524]">
            Health Insurance Premium
          </label>
          <div className="relative">
            <input
              id={`${idPrefix}-health`}
              inputMode="decimal"
              value={form.healthMonthly}
              onChange={(e) => set({ healthMonthly: e.target.value })}
              className={`${inputClass} pr-16`}
            />
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-[#4b5563]">
              / Month
            </span>
          </div>
        </div>
      </div>

      {result && (
        <div className="mt-5 border-t border-[#eef1f6] pt-4">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.14em] text-[#4b5563]">
            <LineIcon
              className="h-4 w-4"
              d={
                <>
                  <path d="M3 17l5-6 4 3 6-8" />
                  <path d="M15 6h4v4" />
                </>
              }
            />
            Live Breakdown
          </p>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-[#4b5563]">Gross Income</dt>
              <dd className="font-bold tabular-nums">
                {formatUSD(result.grossAnnual)} / yr
                <span className="block text-right text-xs font-medium text-[#4b5563]">
                  {formatUSD(result.grossAnnual / PERIODS_PER_YEAR[form.frequency])} / period
                </span>
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-[#4b5563]">Est. Federal &amp; State Taxes</dt>
              <dd className="font-bold tabular-nums">
                −{formatUSD(result.federalAnnual + result.stateAnnual)} / yr
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-[#4b5563]">FICA (Social Security &amp; Medicare)</dt>
              <dd className="font-bold tabular-nums">−{formatUSD(result.ficaAnnual)} / yr</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-[#4b5563]">Pre-Tax Deductions (401(k))</dt>
              <dd className="font-bold tabular-nums">−{formatUSD(result.k401Annual)} / yr</dd>
            </div>
            {result.healthAnnual > 0 && (
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-[#4b5563]">Health Premium (after tax)</dt>
                <dd className="font-bold tabular-nums">−{formatUSD(result.healthAnnual)} / yr</dd>
              </div>
            )}
            <div className="flex items-baseline justify-between gap-3 border-t border-[#eef1f6] pt-2">
              <dt className="font-semibold text-[#0f1524]">Net Annual Take-Home Pay</dt>
              <dd className="font-bold tabular-nums">{formatUSD(result.netAnnual)} / yr</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-[#4b5563]">Estimated Take-Home Per Paycheck</dt>
              <dd className="font-bold tabular-nums">{formatUSD(result.netPerPeriod)}</dd>
            </div>
          </dl>
          {result.stateNote && (
            <p className="mt-3 text-xs leading-5 text-[#4b5563]">{result.stateNote}</p>
          )}
        </div>
      )}
    </article>
  );
}

export default function CompareCalculator() {
  const [formA, setFormA] = useState<OfferForm>(DEFAULT_A);
  const [formB, setFormB] = useState<OfferForm>(DEFAULT_B);
  const [exportStatus, setExportStatus] = useState("");

  useEffect(() => {
    document.title = "Compare Job Offers & Salaries | Ceruv";
  }, []);

  const resultA = useMemo(() => computeOffer(formA, formA.frequency), [formA]);
  const resultB = useMemo(() => computeOffer(formB, formB.frequency), [formB]);
  const monthlyA = useMemo(() => monthlyNet(formA), [formA]);
  const monthlyB = useMemo(() => monthlyNet(formB), [formB]);

  const a = resultA && monthlyA !== null ? { ...resultA, netMonthly: monthlyA } : null;
  const b = resultB && monthlyB !== null ? { ...resultB, netMonthly: monthlyB } : null;
  const valid = a !== null && b !== null;

  const diffMonthly = valid ? roundToCents(b.netMonthly - a.netMonthly) : 0;
  const diffPct = valid && a.netMonthly > 0 ? Math.round((diffMonthly / a.netMonthly) * 1000) / 10 : 0;
  const diffAnnual = valid ? roundToCents(b.netAnnual - a.netAnnual) : 0;
  const diffPerPeriod = valid ? roundToCents(b.netPerPeriod - a.netPerPeriod) : 0;
  const betterIsB = diffMonthly >= 0;

  const maxBar = valid
    ? Math.max(a.netAnnual, b.netAnnual, a.taxesAnnual, b.taxesAnnual, a.k401Annual, b.k401Annual, 1)
    : 1;

  const barGroups = valid
    ? [
        { label: "Net Take-Home", aVal: a.netAnnual, bVal: b.netAnnual, color: "#4f46e5" },
        { label: "Taxes", aVal: a.taxesAnnual, bVal: b.taxesAnnual, color: "#8b5cf6" },
        { label: "Pre-Tax Deductions", aVal: a.k401Annual, bVal: b.k401Annual, color: "#c4b5fd" },
      ]
    : [];

  const breakdownRows: {
    label: string;
    aVal: number;
    bVal: number;
    goodWhenPositive: boolean;
    money: boolean;
    unit: string;
  }[] = valid
    ? [
        { label: "Base Salary", aVal: a.baseAnnual, bVal: b.baseAnnual, goodWhenPositive: true, money: true, unit: " / yr" },
        { label: "Total Cash Compensation", aVal: a.grossAnnual, bVal: b.grossAnnual, goodWhenPositive: true, money: true, unit: " / yr" },
        { label: "Total Taxes", aVal: a.taxesAnnual, bVal: b.taxesAnnual, goodWhenPositive: false, money: true, unit: " / yr" },
        { label: "Total Pre-Tax Deductions", aVal: a.k401Annual, bVal: b.k401Annual, goodWhenPositive: false, money: true, unit: " / yr" },
        { label: "Employer 401(k) Match", aVal: a.matchAnnual, bVal: b.matchAnnual, goodWhenPositive: true, money: true, unit: " / yr" },
        { label: "Net Annual Take-Home", aVal: a.netAnnual, bVal: b.netAnnual, goodWhenPositive: true, money: true, unit: " / yr" },
        { label: "Net Monthly Take-Home", aVal: a.netMonthly, bVal: b.netMonthly, goodWhenPositive: true, money: true, unit: " / mo" },
        { label: "Net Paycheck Take-Home", aVal: a.netPerPeriod, bVal: b.netPerPeriod, goodWhenPositive: true, money: true, unit: " / paycheck" },
      ]
    : [];

  function handleReset() {
    setFormA(DEFAULT_A);
    setFormB(DEFAULT_B);
    setExportStatus("Fields reset to the default offers.");
  }

  function handleExportCsv() {
    if (!valid) return;
    const header = "Item,Offer A,Offer B,Variance (B - A)";
    const lines = breakdownRows.map(
      (r) => `"${r.label}",${r.aVal.toFixed(2)},${r.bVal.toFixed(2)},${roundToCents(r.bVal - r.aVal).toFixed(2)}`,
    );
    const csv = [header, ...lines].join("\r\n");
    downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), "ceruv-job-offer-comparison.csv");
    setExportStatus("Comparison exported as CSV — opens in Excel.");
  }

  function handleDownloadPdf() {
    if (!valid) return;
    const printWindow = window.open("", "_blank", "width=820,height=700");
    if (!printWindow) {
      setExportStatus("Please allow pop-ups for this site to download the PDF summary.");
      return;
    }
    const rowsHtml = breakdownRows
      .map(
        (r) =>
          `<tr><td style="padding:8px 0;border-bottom:1px solid #e6eaf0;">${escapeHtml(r.label)}</td><td style="text-align:right;padding:8px 0;border-bottom:1px solid #e6eaf0;font-weight:700;">${formatUSD(r.aVal)}</td><td style="text-align:right;padding:8px 0;border-bottom:1px solid #e6eaf0;font-weight:700;">${formatUSD(r.bVal)}</td><td style="text-align:right;padding:8px 0;border-bottom:1px solid #e6eaf0;font-weight:700;">${fmtSigned(roundToCents(r.bVal - r.aVal))}</td></tr>`,
      )
      .join("");
    printWindow.document.write(
      `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Job Offer Comparison — Ceruv</title>` +
        `<style>body{font-family:Arial,Helvetica,sans-serif;color:#0f1524;max-width:680px;margin:48px auto;padding:0 24px;}h1{font-size:26px;}p{color:#4b5563;line-height:1.6;}table{width:100%;border-collapse:collapse;font-size:14px;}th{text-align:left;padding:8px 0;border-bottom:2px solid #0f1524;}th:nth-child(n+2),td:nth-child(n+2){text-align:right;}</style></head>` +
        `<body><p style="color:#4f46e5;font-weight:700;margin:0;">Ceruv</p><h1>Compare Job Offers &amp; Salaries — 2026</h1>` +
        `<p>Offer A: ${escapeHtml(formA.role)} — ${formatUSD0(a.baseAnnual)} ${formA.payType === "hourly" ? "/ hour" : "/ year"}, ${a.stateName}. Offer B: ${escapeHtml(formB.role)} — ${formatUSD0(b.baseAnnual)} ${formB.payType === "hourly" ? "/ hour" : "/ year"}, ${b.stateName}.</p>` +
        `<p><strong>Offer ${betterIsB ? "B" : "A"} pays ${formatUSD(Math.abs(diffAnnual))} more per year in net take-home pay (${Math.abs(diffPct)}%).</strong></p>` +
        `<table><thead><tr><th>Item</th><th>Offer A</th><th>Offer B</th><th>Variance</th></tr></thead><tbody>${rowsHtml}</tbody></table>` +
        `<p>Computed live by the Ceruv 2026 engines (IRS Pub. 15-T withholding, Social Security to the $184,500 wage base, Medicare, state tax where modelled). Estimates only — not tax or legal advice. https://ceruv.com/calculators/compare</p></body></html>`,
    );
    printWindow.document.close();
    setExportStatus("PDF summary opened — choose Save as PDF in your browser.");
  }

  return (
    <main className="mx-auto max-w-[1200px] px-5 pb-16 pt-6 md:px-8">
      <GradientDefs />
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
          Compare Offers
        </span>
      </nav>

      <div className="mt-8 text-center">
        <p className="inline-flex items-center gap-2 rounded-full bg-[#e4e9fd] px-4 py-2 text-[11px] font-bold uppercase tracking-[.14em] text-[#4f46e5]">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="#4f46e5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
            <path d="M20 6 9 17l-5-5" />
          </svg>
          100% Free · No account required · Verified 2026 tax tables
        </p>
        <h1 className="mx-auto mt-5 max-w-[720px] text-[clamp(2rem,4vw,2.9rem)] font-bold leading-[1.08] tracking-[-.03em] text-[#0f1524]">
          Compare Job Offers &amp; Salaries
        </h1>
        <p className="mx-auto mt-4 max-w-[640px] text-base leading-7 text-[#4b5563]">
          Compare two compensation packages side-by-side. See the real difference in net take-home pay, bonuses,
          retirement matches, and deductions.
        </p>
      </div>

      <div className="mt-12 grid items-start gap-5 lg:grid-cols-[1fr_340px_1fr]">
        <OfferCard
          title="Offer A"
          subtitle="Current Job / Current / Baseline"
          icon="briefcase"
          form={formA}
          setForm={setFormA}
          result={a}
          idPrefix="offer-a"
        />

        {/* Centre result card */}
        <div className={`${cardClass} p-5 md:p-6 lg:sticky lg:top-24`}>
          {valid ? (
            <div aria-live="polite">
              <div className="rounded-[14px] bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] p-5 text-center text-white shadow-[0_8px_20px_rgba(79,70,229,.35)]">
                <p className="text-sm font-semibold text-white/85">
                  Offer {betterIsB ? "B" : "A"} pays
                </p>
                <p className="mt-1 text-3xl font-bold tabular-nums">{fmtSigned(diffAnnual)}</p>
                <p className="mt-1 text-sm text-white/85">
                  more per year in net take-home pay ({diffPct >= 0 ? "+" : "−"}
                  {Math.abs(diffPct)}%)
                </p>
              </div>
              <p className="mt-4 flex items-center justify-center gap-2 text-center text-sm font-semibold text-[#0f1524]">
                <LineIcon
                  className="h-4 w-4"
                  d={
                    <>
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v10M9.5 9.5 12 7l2.5 2.5" />
                    </>
                  }
                />
                {fmtSigned(diffPerPeriod)} more per pay period
              </p>
              {b.matchAnnual !== a.matchAnnual && (
                <p className="mt-2 flex items-center justify-center gap-2 text-center text-sm text-[#4b5563]">
                  <LineIcon
                    className="h-4 w-4"
                    d={
                      <>
                        <circle cx="12" cy="12" r="9" />
                        <path d="m8.5 12.5 2.5 2.5 4.5-5" />
                      </>
                    }
                  />
                  Offer {b.matchAnnual > a.matchAnnual ? "B" : "A"} includes{" "}
                  {formatUSD(Math.abs(b.matchAnnual - a.matchAnnual))} more 401(k) employer match
                </p>
              )}

              <div className="mt-6" aria-label="Comparison chart">
                <div className="flex h-[160px] items-end justify-around gap-2 border-b border-[#e6eaf0] pb-0">
                  {barGroups.map((g) => (
                    <div key={g.label} className="flex h-full items-end gap-1.5">
                      <div className="flex h-full flex-col items-center justify-end">
                        <div
                          className="w-7 rounded-t-md sm:w-9"
                          style={{ height: `${Math.max(2, (g.aVal / maxBar) * 140)}px`, background: g.color, opacity: 0.75 }}
                          title={`Offer A ${g.label}: ${formatUSD(g.aVal)}`}
                        />
                        <span className="mt-1.5 text-[11px] font-semibold text-[#4b5563]">A</span>
                      </div>
                      <div className="flex h-full flex-col items-center justify-end">
                        <div
                          className="w-7 rounded-t-md sm:w-9"
                          style={{ height: `${Math.max(2, (g.bVal / maxBar) * 140)}px`, background: g.color }}
                          title={`Offer B ${g.label}: ${formatUSD(g.bVal)}`}
                        />
                        <span className="mt-1.5 text-[11px] font-semibold text-[#4b5563]">B</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-[#4b5563]">
                  {barGroups.map((g) => (
                    <span key={g.label} className="flex items-center gap-1.5">
                      <span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm" style={{ background: g.color }} />
                      {g.label}
                    </span>
                  ))}
                </div>
                <p className="mt-2 text-center text-xs text-[#4b5563]">Annual amounts · Offer A vs Offer B</p>
              </div>

              <div className="mt-6 space-y-2">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] px-5 py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(79,70,229,.35)] transition-opacity hover:opacity-90"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                    <path d="M12 3v12m0 0 4-4m-4 4-4-4" />
                    <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
                  </svg>
                  Download Side-by-Side PDF (Free)
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-[#e6eaf0] bg-white px-5 py-3 text-sm font-semibold text-[#0f1524] shadow-sm transition-colors hover:border-[#4f46e5] hover:text-[#4f46e5]"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <path d="M14 2v6h6" />
                    <path d="M9 13h6M9 17h6" />
                  </svg>
                  Export Comparison to Excel
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-[#e6eaf0] bg-white px-5 py-3 text-sm font-semibold text-[#0f1524] shadow-sm transition-colors hover:border-[#4f46e5] hover:text-[#4f46e5]"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                    <path d="M3 12a9 9 0 1 0 3-6.7" />
                    <path d="M3 4v5h5" />
                  </svg>
                  Reset Fields
                </button>
              </div>
              <p aria-live="polite" className="mt-3 min-h-5 text-center text-sm text-[#4b5563]">
                {exportStatus}
              </p>
            </div>
          ) : (
            <p role="alert" className="text-sm text-red-700">
              Enter a base salary above $0 for both offers to compare them.
            </p>
          )}
        </div>

        <OfferCard
          title="Offer B"
          subtitle="New Offer / New Offer / Alternative"
          icon="star"
          form={formB}
          setForm={setFormB}
          result={b}
          idPrefix="offer-b"
        />
      </div>

      {/* Comprehensive Comparison Breakdown */}
      <section aria-labelledby="breakdown-heading" className="mt-14">
        <h2 id="breakdown-heading" className="text-2xl font-bold tracking-[-.02em] text-[#0f1524]">
          Comprehensive Comparison Breakdown
        </h2>
        {valid ? (
          <div className={`${cardClass} mt-6 overflow-x-auto`}>
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#e6eaf0] bg-[#fafbfc]">
                  <th scope="col" className="px-5 py-3 font-bold">Item</th>
                  <th scope="col" className="px-5 py-3 text-right font-bold">Offer A</th>
                  <th scope="col" className="px-5 py-3 text-right font-bold">Offer B</th>
                  <th scope="col" className="px-5 py-3 text-right font-bold">Variance</th>
                </tr>
              </thead>
              <tbody>
                {breakdownRows.map((r) => {
                  const variance = roundToCents(r.bVal - r.aVal);
                  const good = r.goodWhenPositive ? variance >= 0 : variance <= 0;
                  return (
                    <tr key={r.label} className="border-b border-[#e6eaf0] last:border-b-0">
                      <td className="px-5 py-3 text-[#4b5563]">{r.label}</td>
                      <td className="px-5 py-3 text-right font-semibold tabular-nums">
                        {formatUSD(r.aVal)}
                        {r.unit}
                      </td>
                      <td className="px-5 py-3 text-right font-semibold tabular-nums">
                        {formatUSD(r.bVal)}
                        {r.unit}
                      </td>
                      <td
                        className={`px-5 py-3 text-right font-bold tabular-nums ${
                          variance === 0 ? "text-[#4b5563]" : good ? "text-[#16a34a]" : "text-[#b94a3d]"
                        }`}
                      >
                        {fmtSigned(variance)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="px-5 py-4 text-xs leading-5 text-[#4b5563]">
              Monthly figures are the engine&apos;s monthly-paycheck result; annual figures are computed annually —
              per-paycheck rounding can differ by a few cents over the year. Bonuses are included in gross and
              withheld on the aggregate basis; an employer may instead withhold a bonus at the flat 22%
              supplemental rate.
            </p>
          </div>
        ) : (
          <p role="alert" className="mt-6 text-sm text-red-700">
            Enter a base salary above $0 for both offers to see the breakdown.
          </p>
        )}
      </section>

      {/* Verified Calculations */}
      <section aria-labelledby="verified-heading" className="mt-14">
        <h2 id="verified-heading" className="text-2xl font-bold tracking-[-.02em] text-[#0f1524]">
          Verified Calculations for the 2026 Tax Year
        </h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          <div className={cardClass + " p-5"}>
            <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eef0fe]">
              <LineIcon
                d={
                  <>
                    <path d="M12 2.5 20 5.5v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10v-6z" />
                    <path d="m8.5 12 2.5 2.5 4.5-5" />
                  </>
                }
              />
            </span>
            <h3 className="mt-4 text-base font-bold text-[#0f1524]">IRS &amp; State Tax Compliant</h3>
            <p className="mt-2 text-sm leading-7 text-[#4b5563]">
              Federal withholding from IRS Pub. 15-T and brackets from Rev. Proc. 2025-32, plus state tax from
              each state&apos;s own verified Ceruv engine where one exists.
            </p>
          </div>
          <div className={cardClass + " p-5"}>
            <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eef0fe]">
              <LineIcon
                d={
                  <>
                    <rect x="4" y="2.5" width="16" height="19" rx="2.5" />
                    <path d="M8 7h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h8" />
                  </>
                }
              />
            </span>
            <h3 className="mt-4 text-base font-bold text-[#0f1524]">Pre-Tax Deductions Accounted</h3>
            <p className="mt-2 text-sm leading-7 text-[#4b5563]">
              401(k) contributions lower your withholding wages (but not Social Security or Medicare), and employer
              matches are shown separately — never counted as take-home pay.
            </p>
          </div>
          <div className={cardClass + " p-5"}>
            <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eef0fe]">
              <LineIcon
                d={
                  <>
                    <rect x="4" y="10.5" width="16" height="10" rx="2.5" />
                    <path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" />
                    <path d="M12 14.5v2.5" />
                  </>
                }
              />
            </span>
            <h3 className="mt-4 text-base font-bold text-[#0f1524]">100% Private — No Personal Data Saved</h3>
            <p className="mt-2 text-sm leading-7 text-[#4b5563]">
              Every calculation runs in your browser. Nothing is uploaded, nothing is stored, and there is no
              account or sign-up.
            </p>
          </div>
        </div>
      </section>

      {/* How to Evaluate Two Offers */}
      <section aria-labelledby="evaluate-heading" className="mt-14">
        <h2 id="evaluate-heading" className="text-2xl font-bold tracking-[-.02em] text-[#0f1524]">
          How to Evaluate Two Offers
        </h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          <div className={cardClass + " p-5"}>
            <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eef0fe]">
              <LineIcon
                d={
                  <>
                    <path d="M3 17l5-6 4 3 6-8" />
                    <path d="M15 6h4v4" />
                  </>
                }
              />
            </span>
            <h3 className="mt-4 text-base font-bold text-[#0f1524]">Look Beyond Base Salary</h3>
            <p className="mt-2 text-sm leading-7 text-[#4b5563]">
              Factor in bonuses, commissions, and equity. A higher salary in a higher-tax state can mean less
              take-home pay than a lower salary elsewhere.
            </p>
          </div>
          <div className={cardClass + " p-5"}>
            <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eef0fe]">
              <LineIcon
                d={
                  <>
                    <path d="M12 20.5S3.5 15.5 3.5 9.5A4.5 4.5 0 0 1 12 6.5a4.5 4.5 0 0 1 8.5 3c0 6-8.5 11-8.5 11z" />
                  </>
                }
              />
            </span>
            <h3 className="mt-4 text-base font-bold text-[#0f1524]">Evaluate Health &amp; Benefits Costs</h3>
            <p className="mt-2 text-sm leading-7 text-[#4b5563]">
              Insurance premiums directly impact your take-home pay. A $150/month premium costs $1,800 a year —
              compare it against the salary difference.
            </p>
          </div>
          <div className={cardClass + " p-5"}>
            <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eef0fe]">
              <LineIcon
                d={
                  <>
                    <rect x="3" y="4.5" width="18" height="16" rx="2.5" />
                    <path d="M8 2.5v4M16 2.5v4M3 9.5h18" />
                  </>
                }
              />
            </span>
            <h3 className="mt-4 text-base font-bold text-[#0f1524]">Calculate Employer Retirement Match</h3>
            <p className="mt-2 text-sm leading-7 text-[#4b5563]">
              Employer matching is free money that adds to total compensation. A 4% match on an $85,000 salary is
              $3,400 a year on top of your pay.
            </p>
          </div>
        </div>
        <p className="mt-8 text-center text-xs leading-5 text-[#4b5563]">
          Sources: IRS Rev. Proc. 2025-32 (2026 brackets &amp; standard deduction), IRS Pub. 15-T (2026)
          withholding, IRS Topic 751 (Social Security &amp; Medicare). Estimates only — not tax or legal advice.
          See the <Link href="/tax-rates" className="font-semibold text-[#4f46e5] underline underline-offset-2">2026 tax rates &amp; brackets</Link> or the{" "}
          <Link href="/calculators/paycheck" className="font-semibold text-[#4f46e5] underline underline-offset-2">paycheck calculator</Link>.
        </p>
      </section>
    </main>
  );
}
