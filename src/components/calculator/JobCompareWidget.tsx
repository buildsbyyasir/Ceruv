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

type Offer = NonNullable<ReturnType<typeof compareOffers>>["a"];

/** Gradient-stroke line icon, matching the suite icons. */
function OfferIcon({ kind }: { kind: "briefcase" | "star" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="url(#ceruvIconGrad)"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
    >
      {kind === "briefcase" ? (
        <>
          <rect x="2.5" y="7" width="19" height="13.5" rx="2.5" />
          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        </>
      ) : (
        <path d="M12 2.5 14.6 8.6l6.7.7-5 4.5 1.4 6.6L12 17l-5.7 3.4 1.4-6.6-5-4.5 6.7-.7z" />
      )}
    </svg>
  );
}

/**
 * One offer card — inputs and live result in a single premium card, exactly
 * like the screenshot: icon + Current Job / New Offer label, Salary /
 * Filing Status / State rows, then Est. Take-Home. Values are computed live
 * by the real engines (federal + that state's own Tier A engine where one
 * exists). Defaults: Offer A $75,000 Single Texas, Offer B $85,000 Single
 * Texas.
 */
function OfferCard(props: {
  title: string;
  subtitle: string;
  icon: "briefcase" | "star";
  salary: string;
  setSalary: (v: string) => void;
  status: FilingStatus;
  setStatus: (v: FilingStatus) => void;
  stateCode: string;
  setStateCode: (v: string) => void;
  idPrefix: string;
  offer: Offer | null;
  statusLabel: string;
}) {
  const { title, subtitle, icon, salary, setSalary, status, setStatus, stateCode, setStateCode, idPrefix, offer, statusLabel } =
    props;
  return (
    <article className="rounded-[14px] border border-[#e6eaf0] bg-white p-5 shadow-[0_1px_2px_rgba(15,21,36,.05),0_10px_28px_rgba(15,21,36,.05)] md:p-6">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eef0fe]">
          <OfferIcon kind={icon} />
        </span>
        <div>
          <p className="text-[11px] font-semibold text-[#4b5563]">{subtitle}</p>
          <h3 className="text-lg font-bold leading-6 tracking-tight text-[#0f1524]">{title}</h3>
        </div>
      </div>
      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex items-center justify-between gap-4">
          <dt className="shrink-0 text-[#4b5563]">Salary</dt>
          <dd className="w-[170px]">
            <label htmlFor={`${idPrefix}-salary`} className="sr-only">
              Salary
            </label>
            <input
              id={`${idPrefix}-salary`}
              inputMode="decimal"
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
              className={`${inputClass} py-2! text-right font-semibold tabular-nums`}
            />
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="shrink-0 text-[#4b5563]">Filing Status</dt>
          <dd className="w-[170px]">
            <label htmlFor={`${idPrefix}-status`} className="sr-only">
              Filing Status
            </label>
            <select
              id={`${idPrefix}-status`}
              value={status}
              onChange={(e) => setStatus(e.target.value as FilingStatus)}
              className={`${selectClass} py-2! text-right font-semibold`}
            >
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="shrink-0 text-[#4b5563]">State</dt>
          <dd className="w-[170px]">
            <label htmlFor={`${idPrefix}-state`} className="sr-only">
              State
            </label>
            <select
              id={`${idPrefix}-state`}
              value={stateCode}
              onChange={(e) => setStateCode(e.target.value)}
              className={`${selectClass} py-2! text-right font-semibold`}
            >
              {STATE_CODES.map((code) => (
                <option key={code} value={code}>
                  {US_STATE_NAMES[code]}
                </option>
              ))}
            </select>
          </dd>
        </div>
        {offer && (
          <div className="flex items-center justify-between gap-4">
            <dt className="shrink-0 text-[#4b5563]">State tax</dt>
            <dd className="text-right font-semibold tabular-nums text-[#0f1524]">
              {offer.status === "not-modelled"
                ? "Not modelled yet"
                : offer.status === "no-tax"
                  ? "$0 — no state income tax"
                  : `−${formatUSD(offer.stateTaxMonthly)} / month`}
            </dd>
          </div>
        )}
      </dl>
      {offer && (
        <>
          <div className="mt-5 border-t border-[#eef1f6] pt-4">
            <p className="text-xs font-semibold uppercase tracking-[.14em] text-[#4b5563]">Est. Take-Home</p>
            <p className="mt-1 text-[28px] font-bold leading-9 tabular-nums text-[#0f1524]">
              {formatUSD(offer.netMonthly)} / mo
            </p>
            <p className="mt-1 text-xs leading-5 text-[#4b5563]">
              {statusLabel} · {offer.stateName}
            </p>
          </div>
          {offer.statePage ? (
            <p className="mt-3 text-xs leading-5 text-[#4b5563]">
              <Link
                href={`/calculators/${offer.statePage}`}
                className="font-semibold text-[#4f46e5] underline underline-offset-2"
              >
                Open the {offer.stateName} paycheck calculator →
              </Link>
            </p>
          ) : offer.status === "not-modelled" ? (
            <p className="mt-3 text-xs leading-5 text-[#4b5563]">
              Federal estimate only — {offer.stateName} state tax is not modelled yet, so take-home will be lower
              once it is included.
            </p>
          ) : null}
        </>
      )}
    </article>
  );
}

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

  return (
    <div id="job-compare">
      <div className="grid gap-5 md:grid-cols-2">
        <OfferCard
          title="Offer A"
          subtitle="Current Job"
          icon="briefcase"
          salary={salaryA}
          setSalary={setSalaryA}
          status={statusA}
          setStatus={setStatusA}
          stateCode={stateA}
          setStateCode={setStateA}
          idPrefix="offer-a"
          offer={result?.a ?? null}
          statusLabel={STATUS_OPTIONS.find((o) => o.value === statusA)?.label ?? "Single"}
        />
        <OfferCard
          title="Offer B"
          subtitle="New Offer"
          icon="star"
          salary={salaryB}
          setSalary={setSalaryB}
          status={statusB}
          setStatus={setStatusB}
          stateCode={stateB}
          setStateCode={setStateB}
          idPrefix="offer-b"
          offer={result?.b ?? null}
          statusLabel={STATUS_OPTIONS.find((o) => o.value === statusB)?.label ?? "Single"}
        />
      </div>
      {result ? (
        <div aria-live="polite" className="mt-5">
          {/* Difference banner — white card, green figure, exactly like the screenshot. */}
          <div className="rounded-[14px] border border-[#e6eaf0] bg-white p-5 text-center shadow-[0_1px_2px_rgba(15,21,36,.05),0_10px_28px_rgba(15,21,36,.05)]">
            <p className="text-2xl font-bold tabular-nums text-[#16a34a]">
              {result.diffMonthly >= 0 ? "+" : "−"}
              {formatUSD(Math.abs(result.diffMonthly))} / month
            </p>
            <p className="mt-1 text-[13px] text-[#4b5563]">
              {result.diffMonthly >= 0
                ? `(+${result.diffPct}% increase in net take-home pay)`
                : `(${result.diffPct}% decrease in net take-home pay)`}
            </p>
          </div>
          <p className="mt-4 text-center text-xs leading-5 text-[#4b5563]">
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
