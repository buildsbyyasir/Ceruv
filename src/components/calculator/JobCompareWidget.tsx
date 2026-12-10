"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { formatUSD } from "@/lib/money";
import { US_STATE_NAMES } from "@/lib/tax/engine";
import type { FilingStatus } from "@/lib/tax/us-2026";
import { compareOffers } from "@/lib/tax/job-compare";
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

const STATE_CODES = Object.keys(US_STATE_NAMES).sort((a, b) =>
  US_STATE_NAMES[a].localeCompare(US_STATE_NAMES[b]),
);

function OfferPanel(props: {
  title: string;
  salary: string;
  setSalary: (v: string) => void;
  status: FilingStatus;
  setStatus: (v: FilingStatus) => void;
  stateCode: string;
  setStateCode: (v: string) => void;
  idPrefix: string;
}) {
  const { title, salary, setSalary, status, setStatus, stateCode, setStateCode, idPrefix } = props;
  return (
    <div className="rounded-[20px] border border-[var(--line)] bg-white p-5 md:p-6">
      <p className="text-[10px] font-black uppercase tracking-[.18em] text-[var(--brand-blue)]">{title}</p>
      <div className="mt-4 space-y-4">
        <div>
          <label htmlFor={`${idPrefix}-salary`} className="mb-1.5 block text-sm font-semibold">
            Salary
          </label>
          <input
            id={`${idPrefix}-salary`}
            inputMode="decimal"
            value={salary}
            onChange={(e) => setSalary(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={`${idPrefix}-status`} className="mb-1.5 block text-sm font-semibold">
            Filing Status
          </label>
          <select
            id={`${idPrefix}-status`}
            value={status}
            onChange={(e) => setStatus(e.target.value as FilingStatus)}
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
          <label htmlFor={`${idPrefix}-state`} className="mb-1.5 block text-sm font-semibold">
            State
          </label>
          <select
            id={`${idPrefix}-state`}
            value={stateCode}
            onChange={(e) => setStateCode(e.target.value)}
            className={selectClass}
          >
            {STATE_CODES.map((code) => (
              <option key={code} value={code}>
                {US_STATE_NAMES[code]}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

/**
 * Compare two job offers side by side. Each offer's monthly take-home is
 * computed live by the real engines (federal + that state's own Tier A
 * engine where one exists). Defaults: Offer A $75,000 Single Texas,
 * Offer B $85,000 Single Texas.
 */
export function JobCompareWidget() {
  const [salaryA, setSalaryA] = useState("75000");
  const [statusA, setStatusA] = useState<FilingStatus>("single");
  const [stateA, setStateA] = useState("TX");
  const [salaryB, setSalaryB] = useState("85000");
  const [statusB, setStatusB] = useState<FilingStatus>("single");
  const [stateB, setStateB] = useState("TX");

  const result = useMemo(() => {
    const a = num(salaryA);
    const b = num(salaryB);
    if (a <= 0 || b <= 0) return null;
    try {
      return compareOffers(
        { salaryAnnual: a, status: statusA, stateCode: stateA },
        { salaryAnnual: b, status: statusB, stateCode: stateB },
      );
    } catch {
      return null;
    }
  }, [salaryA, statusA, stateA, salaryB, statusB, stateB]);

  const renderOfferResult = (
    label: string,
    subtitle: string,
    statusLabel: string,
    offer: NonNullable<ReturnType<typeof compareOffers>>["a"],
  ) => (
    <div className="rounded-[20px] border border-[var(--line)] bg-white p-5 md:p-6">
      <p className="text-[10px] font-black uppercase tracking-[.18em] text-[var(--brand-blue)]">{subtitle}</p>
      <p className="mt-1 text-lg font-bold">{label}</p>
      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-[var(--muted)]">Salary</dt>
          <dd className="font-semibold tabular-nums">{formatUSD(offer.grossMonthly * 12)} / year</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-[var(--muted)]">Filing Status</dt>
          <dd className="font-semibold">{statusLabel}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-[var(--muted)]">State</dt>
          <dd className="font-semibold">{offer.stateName}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-[var(--muted)]">State tax</dt>
          <dd className="font-semibold tabular-nums">
            {offer.status === "not-modelled"
              ? "Not modelled yet"
              : offer.status === "no-tax"
                ? "$0 — no state income tax"
                : `−${formatUSD(offer.stateTaxMonthly)} / month`}
          </dd>
        </div>
      </dl>
      <p className="mt-4 text-xs font-semibold uppercase tracking-[.14em] text-[var(--muted)]">Est. Take-Home</p>
      <p className="mt-1 text-3xl font-bold tabular-nums">{formatUSD(offer.netMonthly)} / mo</p>
      {offer.statePage ? (
        <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
          <Link href={`/calculators/${offer.statePage}`} className="font-semibold text-[var(--brand-blue)] underline underline-offset-2">
            Open the {offer.stateName} paycheck calculator →
          </Link>
        </p>
      ) : offer.status === "not-modelled" ? (
        <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
          Federal estimate only — {offer.stateName} state tax is not modelled yet, so take-home will be lower once it
          is included.
        </p>
      ) : null}
    </div>
  );

  return (
    <div id="job-compare">
      <div className="grid gap-4 md:grid-cols-2">
        <OfferPanel
          title="Offer A"
          salary={salaryA}
          setSalary={setSalaryA}
          status={statusA}
          setStatus={setStatusA}
          stateCode={stateA}
          setStateCode={setStateA}
          idPrefix="offer-a"
        />
        <OfferPanel
          title="Offer B"
          salary={salaryB}
          setSalary={setSalaryB}
          status={statusB}
          setStatus={setStatusB}
          stateCode={stateB}
          setStateCode={setStateB}
          idPrefix="offer-b"
        />
      </div>
      {result ? (
        <div aria-live="polite" className="mt-4">
          <div className="grid gap-4 md:grid-cols-2">
            {renderOfferResult(
              "Offer A",
              "Current Job",
              STATUS_OPTIONS.find((o) => o.value === statusA)?.label ?? "Single",
              result.a,
            )}
            {renderOfferResult(
              "Offer B",
              "New Offer",
              STATUS_OPTIONS.find((o) => o.value === statusB)?.label ?? "Single",
              result.b,
            )}
          </div>
          <div className="mt-4 rounded-[20px] bg-[var(--green)] p-5 text-center text-white md:p-6">
            <p className="text-2xl font-bold tabular-nums">
              {result.diffMonthly >= 0 ? "+" : "−"}
              {formatUSD(Math.abs(result.diffMonthly))} / month
            </p>
            <p className="mt-1 text-sm text-white/80">
              {result.diffMonthly >= 0
                ? `(+${result.diffPct}% increase in net take-home pay)`
                : `(${result.diffPct}% decrease in net take-home pay)`}
            </p>
          </div>
          <p className="mt-4 text-center text-xs leading-5 text-[var(--muted)]">
            Monthly take-home from the verified 2026 engines — federal withholding (IRS Pub. 15-T) plus state tax
            where that state has its own Ceruv calculator. State tax is $0 in no-income-tax states.
          </p>
        </div>
      ) : (
        <p role="alert" className="mt-4 text-sm text-red-700">
          Enter a valid salary above $0 for both offers to compare them.
        </p>
      )}
    </div>
  );
}
