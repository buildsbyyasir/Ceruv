"use client";

import { useState } from "react";
import { formatUSD0 } from "@/lib/money";
import { STANDARD_DEDUCTIONS_2026, type FilingStatus } from "@/lib/tax/us-2026";

/**
 * 2026 federal income-tax brackets — display rows computed in
 * @/lib/tax/brackets-display from the verified Rev. Proc. 2025-32 data.
 */
import { bracketRows } from "@/lib/tax/brackets-display";

const TABS: { value: FilingStatus; label: string }[] = [
  { value: "single", label: "Single Filers" },
  { value: "married-joint", label: "Married Filing Jointly" },
  { value: "head-of-household", label: "Head of Household" },
];

export function TaxBracketsSection() {
  const [status, setStatus] = useState<FilingStatus>("single");
  const rows = bracketRows(status);
  return (
    <div>
      <div className="flex justify-center">
        <div
          className="inline-flex max-w-full flex-wrap justify-center gap-1 rounded-full bg-[#f4f6fa] p-1"
          role="tablist"
          aria-label="Filing status"
        >
          {TABS.map((t) => (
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
      <div className="mx-auto mt-7 max-w-[860px] overflow-x-auto rounded-[14px] border border-[#e6eaf0] bg-white shadow-[0_1px_2px_rgba(15,21,36,.05),0_10px_28px_rgba(15,21,36,.05)]">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--line)] bg-[#fafbfc]">
              <th scope="col" className="px-5 py-3 font-bold">
                Tax Rate
              </th>
              <th scope="col" className="px-5 py-3 font-bold">
                Taxable Income Range
              </th>
              <th scope="col" className="px-5 py-3 font-bold">
                Estimated Tax Owed
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.rangeLabel} className="border-b border-[var(--line)] last:border-b-0">
                <td className="px-5 py-3 font-bold tabular-nums">{Math.round(r.rate * 100)}%</td>
                <td className="px-5 py-3 tabular-nums">{r.rangeLabel}</td>
                <td className="px-5 py-3 tabular-nums">{r.formula}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mx-auto mt-4 max-w-[860px] text-center text-xs leading-5 text-[var(--muted)]">
        Our calculators automatically apply the latest 2026 IRS tax tables and standard deductions.
      </p>
      <p className="mx-auto mt-2 max-w-[860px] text-center text-xs leading-5 text-[var(--muted)]">
        2026 federal brackets on taxable income (IRS Rev. Proc. 2025-32 §4.01). Standard deduction: Single{" "}
        {formatUSD0(STANDARD_DEDUCTIONS_2026.single)}, Married Filing Jointly{" "}
        {formatUSD0(STANDARD_DEDUCTIONS_2026["married-joint"])}, Head of Household{" "}
        {formatUSD0(STANDARD_DEDUCTIONS_2026["head-of-household"])}. Brackets apply to 2026 income; your
        withholding per paycheck is figured separately under IRS Pub. 15-T.
      </p>
    </div>
  );
}
