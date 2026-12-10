"use client";

import { useMemo, useState } from "react";
import { formatCAD, formatPct, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { calculatePaycheck, type PaycheckResult } from "@/lib/tax/engine";
import type { Td1ClaimCode } from "@/lib/tax/ca-2026";
import { CalculatorShell, Field, inputClass, selectClass } from "@/components/calculator/CalculatorShell";
import { Breakdown, FrequencyTable } from "@/components/calculator/Breakdown";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";

const FREQUENCIES: Frequency[] = ["weekly", "biweekly", "semimonthly", "monthly"];
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function CanadaPaycheckCalculator({ embedded = false }: { embedded?: boolean } = {}) {
  const [salary, setSalary] = useState("60000");
  const [freq, setFreq] = useState<Frequency>("biweekly");
  const [province, setProvince] = useState("ON");
  const [claimCode, setClaimCode] = useState<Td1ClaimCode>(1);
  const [ytd, setYtd] = useState("0");
  const [rrsp, setRrsp] = useState("0");
  const [dependants, setDependants] = useState("0");

  const isQuebec = province === "QC";
  const isOntario = province === "ON";

  const result = useMemo<PaycheckResult | null>(() => {
    const annualGross = num(salary);
    if (salary.trim() === "" || annualGross <= 0 || isQuebec) return null;
    try {
      return calculatePaycheck({
        countryCode: "CA",
        taxYear: 2026,
        filingStatus: "single", // Canada has no filing status; the CA adapter ignores this.
        annualGross,
        frequency: freq,
        provinceCode: province || undefined,
        td1ClaimCode: claimCode,
        ytdWagesBefore: num(ytd),
        rrspAnnual: num(rrsp),
        ontarioDependants: num(dependants),
      });
    } catch {
      return null;
    }
  }, [salary, freq, province, claimCode, ytd, rrsp, dependants, isQuebec]);

  const freqRows = useMemo(() => {
    if (!result || isQuebec) return [];
    return FREQUENCIES.map((f) => {
      try {
        const r = calculatePaycheck({
          countryCode: "CA", taxYear: 2026, filingStatus: "single",
          annualGross: num(salary), frequency: f,
          provinceCode: province || undefined,
          td1ClaimCode: claimCode,
          ytdWagesBefore: num(ytd),
          rrspAnnual: num(rrsp),
          ontarioDependants: num(dependants),
        });
        return { label: FREQUENCY_LABELS[f], gross: r.grossPerPeriod, net: r.netPerPeriod };
      } catch {
        return { label: FREQUENCY_LABELS[f], gross: 0, net: 0 };
      }
    });
  }, [result, salary, province, claimCode, ytd, rrsp, dependants, isQuebec]);

  return (
    <CalculatorShell
      embedded={embedded}
      title={embedded ? undefined : "Canada paycheck calculator"}
      intro={
        embedded
          ? undefined
          : "Enter your salary and TD1 details to see an estimated take-home paycheque for 2026 — federal tax (CRA T4127), Ontario tax where applicable, CPP and CPP2, and EI, line by line."
      }
      breadcrumb={embedded ? undefined : "Canada · Take-home pay"}
      related={
        embedded
          ? undefined
          : [{ href: "/calculators", name: "All calculators" }]
      }
    >
      <p className="mt-4 max-w-2xl text-sm leading-6 text-[var(--muted)]" lang="fr">
        Résumé en français : ce calculateur estime votre paie nette pour 2026 (impôt fédéral et, en Ontario, impôt provincial, RPC et assurance-emploi). Une interface entièrement en français est prévue — pour l&apos;instant, seul ce résumé est offert en français.
      </p>

      <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 md:p-8" aria-label="Paycheque inputs">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Annual salary (CAD)" htmlFor="salary">
            <input id="salary" inputMode="decimal" value={salary} onChange={(e) => setSalary(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Pay frequency" htmlFor="freq">
            <select id="freq" value={freq} onChange={(e) => setFreq(e.target.value as Frequency)} className={selectClass}>
              {FREQUENCIES.map((f) => <option key={f} value={f}>{FREQUENCY_LABELS[f]}</option>)}
            </select>
          </Field>
          <Field label="Province of employment" htmlFor="province" hint="Ontario is the only province implemented. Other provinces return a federal-only estimate with a warning — never a provincial guess. Alberta, BC, Manitoba and the rest are pending province-by-province verification.">
            <select id="province" value={province} onChange={(e) => setProvince(e.target.value)} className={selectClass}>
              <option value="ON">Ontario</option>
              <option value="">Federal only (no province selected)</option>
              <option value="QC">Quebec — not supported yet</option>
            </select>
          </Field>
          <Field label="TD1 claim code" htmlFor="claim" hint="Form TD1 (Personal Tax Credits Return). Code 1 claims the basic personal amount only. Code 0 claims nothing — for example, a second job.">
            <select id="claim" value={claimCode} onChange={(e) => setClaimCode(Number(e.target.value) as Td1ClaimCode)} className={selectClass}>
              <option value={1}>Code 1 — basic personal amount only</option>
              <option value={0}>Code 0 — no claim</option>
            </select>
          </Field>
          <Field label="Wages already paid this year, same employer (CAD)" htmlFor="ytd" hint="Used for the CPP ($74,600 / $85,000) and EI ($68,900) caps. Leave 0 in January.">
            <input id="ytd" inputMode="decimal" value={ytd} onChange={(e) => setYtd(e.target.value)} className={inputClass} />
          </Field>
          <Field label="RRSP contributions, annual (CAD)" htmlFor="rrsp" hint="Reduces the annualized taxable income (A) for federal and Ontario tax. CPP and EI still apply to the full gross pay.">
            <input id="rrsp" inputMode="decimal" value={rrsp} onChange={(e) => setRrsp(e.target.value)} className={inputClass} />
          </Field>
          {isOntario && (
            <Field label="Dependants under 18 (or with a disability)" htmlFor="dependants" hint="For the Ontario tax reduction ($575 per dependant, on top of the $300 basic amount).">
              <input id="dependants" inputMode="decimal" value={dependants} onChange={(e) => setDependants(e.target.value)} className={inputClass} />
            </Field>
          )}
        </div>
      </section>

      {isQuebec ? (
        <div role="alert" className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm leading-6">
          <p className="font-bold">Quebec is not supported yet</p>
          <p className="mt-1">
            Quebec runs its own system: QPP instead of CPP (6.30%), QPIP instead of the EI parental plan, and Revenu Québec tax rates — none of which are implemented in Ceruv yet. Showing a rest-of-Canada estimate for Quebec would be wrong, so no result is shown. Quebec is a separate module on the roadmap; see the <a href="/methodology" className="underline">methodology page</a>.
          </p>
          <p className="mt-2" lang="fr">Le Québec n&apos;est pas encore pris en charge : le RRQ, le RQAP et les taux de Revenu Québec ne sont pas encore mis en œuvre.</p>
        </div>
      ) : result ? (
        <>
          <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 shadow-[0_18px_45px_rgba(23,35,31,.06)] md:p-8" aria-live="polite">
            <p className="text-sm font-semibold text-[var(--muted)]">Estimated take-home pay · per {FREQUENCY_LABELS[freq].toLowerCase()}</p>
            <p className="mt-2 text-5xl font-bold tracking-tight">{formatCAD(result.netPerPeriod)}</p>
            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[var(--line)] pt-5 text-sm md:grid-cols-4">
              <div><p className="text-xs text-[var(--muted)]">Gross per paycheque</p><p className="mt-1 font-bold">{formatCAD(result.grossPerPeriod)}</p></div>
              <div><p className="text-xs text-[var(--muted)]">Take-home, annual</p><p className="mt-1 font-bold">{formatCAD(result.netAnnual)}</p></div>
              <div><p className="text-xs text-[var(--muted)]">Marginal tax rate</p><p className="mt-1 font-bold">{formatPct(result.marginalRate)}</p></div>
              <div><p className="text-xs text-[var(--muted)]">Effective tax rate</p><p className="mt-1 font-bold">{formatPct(result.effectiveRate)}</p></div>
            </div>
            <p className="mt-4 text-xs leading-5 text-[var(--muted)]">
              Annual federal tax (est.): {formatCAD(result.annualFederalLiability)} · Withheld over the year (est.): {formatCAD(result.annualWithholding)}
              {result.cppCapPaycheck ? ` · CPP cap reached in paycheque #${result.cppCapPaycheck}.` : " · CPP cap not reached this year."}
              {result.cpp2CapPaycheck ? ` CPP2 cap in paycheque #${result.cpp2CapPaycheck}.` : ""}
              {result.eiCapPaycheck ? ` EI cap in paycheque #${result.eiCapPaycheck}.` : " EI cap not reached this year."}
            </p>
          </section>

          <Breakdown lines={result.lines} netAnnual={result.netAnnual} netPerPeriod={result.netPerPeriod} periodLabel={FREQUENCY_LABELS[freq].toLowerCase()} />

          {embedded ? (
            <p className="mt-5 text-sm leading-6 text-[var(--muted)]">
              Dataset {result.datasetVersion} · Verified {result.verifiedAt}.{" "}
              <a href="/calculators/canada-paycheck" className="font-semibold text-[var(--ink)] underline underline-offset-2">
                Open the full calculator
              </a>
            </p>
          ) : (
            <>
              <h2 className="mt-10 text-lg font-bold">Same salary, every pay frequency</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">Biweekly pay means 26 paycheques — in some years you get three paycheques in a month.</p>
              <FrequencyTable rows={freqRows} />

              <AssumptionsPanel
                datasetVersion={result.datasetVersion}
                verifiedAt={result.verifiedAt}
                taxYear={result.taxYear}
                sources={result.sources}
                assumptions={result.assumptions}
                exclusions={result.exclusions}
                warnings={result.warnings}
                footerNote="This is an estimate based on the rules above, not tax advice and not a guarantee of your actual paycheque. Your employer's payroll system, benefits, province of employment and TD1 can change the result. For an authoritative withholding check, use CRA's Payroll Deductions Online Calculator (PDOC) at canada.ca/pdoc."
              />
            </>
          )}
        </>
      ) : (
        <p role="alert" className="mt-6 text-sm text-red-700">Enter a valid salary above $0 to see your estimated take-home pay.</p>
      )}

      {!embedded && (
        <section className="mt-10 text-sm leading-7 text-[var(--muted)]">
          <h2 className="text-lg font-bold text-[var(--ink)]">How it works</h2>
          <p className="mt-2">Your gross pay is split by pay frequency. Federal withholding follows the CRA T4127 formula: your annual pay is reduced by the enhanced CPP (first additional + CPP2) and any RRSP to give the annualized taxable income A, then tax is R × A − K minus non-refundable credits at 14% (basic personal amount $16,452, Canada employment amount $1,501, base CPP and EI), divided back into paycheques. CPP is 5.95% on pensionable earnings to $74,600 (maximum $4,230.45), plus CPP2 at 4% on earnings $74,600–$85,000 (maximum $416); EI is 1.63% on insurable earnings to $68,900 (maximum $1,123.07) — both stop once their caps are reached, so later paycheques are larger. In Ontario, provincial tax adds the 5.05%–13.16% brackets, a surtax (20% over $5,818 of basic tax, plus 36% over $7,446), the Ontario Health Premium (to $900) and the tax reduction. Overtime pay is ordinary employment income in Canada — there is no Canadian equivalent of the US &ldquo;no tax on overtime&rdquo; deduction. Ontario overtime is 1.5× over 44 hours a week; the federal threshold (federally regulated industries) is 40 hours.</p>
        </section>
      )}
    </CalculatorShell>
  );
}
