"use client";

import { useState } from "react";
import Link from "next/link";
import { US_NO_INCOME_TAX_STATES, US_STATE_NAMES } from "@/lib/tax/engine";

import { STATE_CALCULATOR_PAGES } from "@/lib/tax/state-pages";
import { TILE_POS } from "@/lib/tax/state-tile-map";

const STATE_CODES = Object.keys(US_STATE_NAMES).sort((a, b) =>
  US_STATE_NAMES[a].localeCompare(US_STATE_NAMES[b]),
);


export function StateInsightsSection() {
  const [selected, setSelected] = useState<string | null>(null);
  const code = selected;
  const name = code ? US_STATE_NAMES[code] : null;
  const page = code ? STATE_CALCULATOR_PAGES[code] : null;
  const noTax = code ? Boolean(US_NO_INCOME_TAX_STATES[code]) : false;

  return (
    <div>
      <div className="grid items-center gap-10 md:grid-cols-2">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[.22em] text-[var(--brand-blue)]">
            State tax &amp; deduction overview
          </p>
          <h2 id="states-heading" className="mt-4 text-3xl font-bold tracking-[-.04em] md:text-4xl">
            State-Specific Tax &amp; Payroll Insights
          </h2>
          <p className="mt-4 max-w-[480px] text-base leading-7 text-[var(--muted)]">
            Calculations adjusted for state income taxes, local withholdings, and paid family leave programs.
          </p>
          <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white px-4 py-2 text-xs font-bold text-[var(--ink-soft)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-blue)]" />
            10 US States Supported · Verified 2026 Rates
          </p>
        </div>
        <div
          className="mx-auto grid w-full max-w-[520px] grid-cols-11 gap-1.5"
          role="group"
          aria-label="Select your state on the map"
        >
          {STATE_CODES.map((c) => {
            const isModelled = Boolean(STATE_CALCULATOR_PAGES[c]);
            const [col, row] = TILE_POS[c] ?? [1, 1];
            return (
              <button
                key={c}
                type="button"
                onClick={() => setSelected(c)}
                aria-pressed={selected === c}
                aria-label={US_STATE_NAMES[c]}
                title={US_STATE_NAMES[c]}
                style={{ gridColumnStart: col, gridRowStart: row }}
                className={
                  selected === c
                    ? "flex aspect-square items-center justify-center rounded-lg bg-gradient-to-br from-[#4f46e5] to-[#7c3aed] text-[11px] font-bold text-white shadow-[0_4px_12px_rgba(79,70,229,.4)]"
                    : isModelled
                      ? "flex aspect-square items-center justify-center rounded-lg border border-[#c7cdf5] bg-[#eef0fe] text-[11px] font-bold text-[#4f46e5] transition-colors hover:border-[#4f46e5]"
                      : "flex aspect-square items-center justify-center rounded-lg border border-[#e6eaf0] bg-white text-[11px] font-semibold text-[#4b5563] transition-colors hover:border-[#4f46e5] hover:text-[#4f46e5]"
                }
              >
                {c}
              </button>
            );
          })}
        </div>
      </div>
      <div aria-live="polite" className="mx-auto mt-8 max-w-[720px] rounded-[14px] border border-[#e6eaf0] bg-white p-6 text-center shadow-[0_1px_2px_rgba(15,21,36,.05),0_10px_28px_rgba(15,21,36,.05)]">
        {!code ? (
          <p className="text-sm leading-7 text-[var(--muted)]">
            Select your state for regional tax insights. Calculations adjust for state income taxes, local
            withholdings, and payroll rules — state tax is included for the 10 taxed states with their own Ceruv
            calculator, and $0 in the nine no-income-tax states.
          </p>
        ) : page ? (
          <div>
            <p className="text-base font-bold">
              {name} — {noTax ? "no state income tax ($0)" : "state tax included"}
            </p>
            <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
              {noTax
                ? `${name} has no broad-based tax on wage income, so state tax is $0.`
                : `${name} has its own verified 2026 Ceruv state paycheck calculator.`}{" "}
              Open it for the full breakdown.
            </p>
            <Link
              href={`/calculators/${page}`}
              className="mt-4 inline-block rounded-full bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] px-5 py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(79,70,229,.35)] transition-opacity hover:opacity-90"
            >
              Open the {name} paycheck calculator →
            </Link>
          </div>
        ) : noTax ? (
          <div>
            <p className="text-base font-bold">{name} — no state income tax ($0)</p>
            <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
              {name} has no broad-based tax on wage income, so state tax is $0. Use the federal paycheck calculator
              for your take-home estimate.
            </p>
            <Link
              href="/calculators/paycheck"
              className="mt-4 inline-block rounded-full bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] px-5 py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(79,70,229,.35)] transition-opacity hover:opacity-90"
            >
              Open the paycheck calculator →
            </Link>
          </div>
        ) : (
          <div>
            <p className="text-base font-bold">{name} — not modelled yet</p>
            <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
              Ceruv does not model {name} income tax yet, so no state tax is included in the result — your take-home
              pay will be lower once state tax is included. Use the federal paycheck calculator for a federal-only
              estimate.
            </p>
            <Link
              href="/calculators/paycheck"
              className="mt-4 inline-block rounded-full bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] px-5 py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(79,70,229,.35)] transition-opacity hover:opacity-90"
            >
              Open the paycheck calculator →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
