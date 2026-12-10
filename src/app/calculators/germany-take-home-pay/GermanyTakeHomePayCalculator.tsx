"use client";

import { useMemo, useState } from "react";
import { formatEUR, formatPct, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { calculatePaycheck, type PaycheckResult } from "@/lib/tax/engine";
import { DE_STEUERKLASSE_LABELS, type DeChurchLand, type DeSteuerklasse } from "@/lib/tax/de-2026";
import { CalculatorShell, Field, inputClass, selectClass } from "@/components/calculator/CalculatorShell";
import { Breakdown, FrequencyTable } from "@/components/calculator/Breakdown";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";

const FREQUENCIES: Frequency[] = ["monthly", "weekly"];
const STEUERKLASSEN: DeSteuerklasse[] = ["I", "II", "III", "IV", "V", "VI"];
const CHURCH_LANDS: { value: DeChurchLand; label: string }[] = [
  { value: "other", label: "Other Länder — 9%" },
  { value: "BY", label: "Bayern — 8%" },
  { value: "BW", label: "Baden-Württemberg — 8%" },
];
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[€,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function GermanyTakeHomePayCalculator({ embedded = false }: { embedded?: boolean } = {}) {
  const [salary, setSalary] = useState("60000");
  const [freq, setFreq] = useState<Frequency>("monthly");
  const [steuerklasse, setSteuerklasse] = useState<DeSteuerklasse>("I");
  const [children, setChildren] = useState("0");
  const [under23, setUnder23] = useState(false);
  const [sachsen, setSachsen] = useState(false);
  const [zusatzbeitrag, setZusatzbeitrag] = useState("2.9");
  const [churchTax, setChurchTax] = useState(false);
  const [churchLand, setChurchLand] = useState<DeChurchLand>("other");

  const childrenCount = num(children);
  const zusatzRate = num(zusatzbeitrag) / 100;

  const { result, error } = useMemo<{ result: PaycheckResult | null; error: string | null }>(() => {
    const annualGross = num(salary);
    if (salary.trim() === "" || annualGross <= 0) return { result: null, error: null };
    try {
      const r = calculatePaycheck({
        countryCode: "DE",
        taxYear: 2026,
        filingStatus: "single", // Germany has no filing status; the DE adapter ignores this.
        annualGross,
        frequency: freq,
        deSteuerklasse: steuerklasse,
        deChildren: childrenCount,
        deChildlessSurcharge: childrenCount === 0 ? !under23 : undefined,
        deSachsen: sachsen,
        deZusatzbeitrag: zusatzRate,
        deChurchTax: churchTax,
        deChurchLand: churchLand,
      });
      return { result: r, error: null };
    } catch (e) {
      return { result: null, error: e instanceof Error ? e.message : "This salary cannot be calculated." };
    }
  }, [salary, freq, steuerklasse, childrenCount, under23, sachsen, zusatzRate, churchTax, churchLand]);

  const freqRows = useMemo(() => {
    if (!result) return [];
    return FREQUENCIES.map((f) => {
      try {
        const r = calculatePaycheck({
          countryCode: "DE", taxYear: 2026, filingStatus: "single",
          annualGross: num(salary), frequency: f,
          deSteuerklasse: steuerklasse,
          deChildren: childrenCount,
          deChildlessSurcharge: childrenCount === 0 ? !under23 : undefined,
          deSachsen: sachsen,
          deZusatzbeitrag: zusatzRate,
          deChurchTax: churchTax,
          deChurchLand: churchLand,
        });
        return { label: FREQUENCY_LABELS[f], gross: r.grossPerPeriod, net: r.netPerPeriod };
      } catch {
        return { label: FREQUENCY_LABELS[f], gross: 0, net: 0 };
      }
    });
  }, [result, salary, steuerklasse, childrenCount, under23, sachsen, zusatzRate, churchTax, churchLand]);

  return (
    <CalculatorShell
      embedded={embedded}
      title={embedded ? undefined : "Germany take-home pay calculator"}
      intro={
        embedded
          ? undefined
          : "Enter your salary and tax class to see an estimated take-home pay (Nettogehalt) for 2026 — Lohnsteuer by Steuerklasse following the BMF machine Programmablaufplan, Solidaritätszuschlag, optional church tax and employee social insurance (RV, AV, KV, PV), line by line."
      }
      breadcrumb={embedded ? undefined : "Germany · Take-home pay · 2026"}
      related={
        embedded
          ? undefined
          : [{ href: "/calculators", name: "All calculators" }]
      }
    >
      <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 md:p-8" aria-label="Take-home pay inputs">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Annual salary — Brutto (EUR)" htmlFor="salary">
            <input id="salary" inputMode="decimal" value={salary} onChange={(e) => setSalary(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Pay frequency" htmlFor="freq" hint="German pay is monthly as standard. Weekly figures are the annual amounts divided by 52.">
            <select id="freq" value={freq} onChange={(e) => setFreq(e.target.value as Frequency)} className={selectClass}>
              {FREQUENCIES.map((f) => <option key={f} value={f}>{FREQUENCY_LABELS[f]}</option>)}
            </select>
          </Field>
          <Field label="Steuerklasse (tax class)" htmlFor="steuerklasse" hint="I: single/divorced · II: single parent (needs at least one child) · III: married, spouse in V — the splitting tariff on your own pay · IV: married, both working · V: married, spouse in III — no Grundfreibetrag · VI: second or further job (not supported yet).">
            <select id="steuerklasse" value={steuerklasse} onChange={(e) => setSteuerklasse(e.target.value as DeSteuerklasse)} className={selectClass}>
              {STEUERKLASSEN.map((k) => <option key={k} value={k}>{DE_STEUERKLASSE_LABELS[k]}</option>)}
            </select>
          </Field>
          <Field label="Children under 25" htmlFor="children" hint="Sets the care-insurance (PV) rate — 1.8% with one child, less per extra child — the Kinderfreibetrag for the Soli/church-tax base, and the Kl. II Entlastungsbetrag.">
            <input id="children" inputMode="numeric" value={children} onChange={(e) => setChildren(e.target.value)} className={inputClass} />
          </Field>
          {childrenCount === 0 && (
            <Field label="Age" htmlFor="under23" hint="The childless care-insurance surcharge (+0.6pp PV, employee only) applies from age 23. Under 23 and childless you pay 1.8% like a parent of one.">
              <label className="flex items-center gap-2 py-3 text-sm font-semibold">
                <input id="under23" type="checkbox" checked={under23} onChange={(e) => setUnder23(e.target.checked)} className="h-4 w-4" />
                I am under 23 (no childless surcharge)
              </label>
            </Field>
          )}
          <Field label="Sachsen" htmlFor="sachsen" hint="In Sachsen the employee pays +0.5pp care insurance (PV) and the employer pays less (1.3% instead of 1.8%).">
            <label className="flex items-center gap-2 py-3 text-sm font-semibold">
              <input id="sachsen" type="checkbox" checked={sachsen} onChange={(e) => setSachsen(e.target.checked)} className="h-4 w-4" />
              I live/work in Sachsen
            </label>
          </Field>
          <Field label="Zusatzbeitrag — health fund additional contribution (%)" htmlFor="zusatzbeitrag" hint="Your health fund's own rate, on top of the 14.6% base rate; you pay half of it (the other half is the employer's). The 2026 average is 2.9%; funds charge roughly 2.1–4.4%.">
            <input id="zusatzbeitrag" inputMode="decimal" value={zusatzbeitrag} onChange={(e) => setZusatzbeitrag(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Kirchensteuer (church tax)" htmlFor="churchtax" hint="Only if you are a registered church member. 8% of the Lohnsteuer in Bayern/Baden-Württemberg, 9% elsewhere. Church-tax capping (Kappung) varies by Land and is not modelled — see the warning below.">
            <label className="flex items-center gap-2 py-3 text-sm font-semibold">
              <input id="churchtax" type="checkbox" checked={churchTax} onChange={(e) => setChurchTax(e.target.checked)} className="h-4 w-4" />
              I pay church tax
            </label>
          </Field>
          {churchTax && (
            <Field label="Bundesland (for the church-tax rate)" htmlFor="churchland">
              <select id="churchland" value={churchLand} onChange={(e) => setChurchLand(e.target.value as DeChurchLand)} className={selectClass}>
                {CHURCH_LANDS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
              </select>
            </Field>
          )}
        </div>
      </section>

      {result ? (
        <>
          <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 shadow-[0_18px_45px_rgba(23,35,31,.06)] md:p-8" aria-live="polite">
            <p className="text-sm font-semibold text-[var(--muted)]">Estimated take-home pay (Netto) · per {FREQUENCY_LABELS[freq].toLowerCase()}</p>
            <p className="mt-2 text-5xl font-bold tracking-tight">{formatEUR(result.netPerPeriod)}</p>
            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[var(--line)] pt-5 text-sm md:grid-cols-4">
              <div><p className="text-xs text-[var(--muted)]">Gross per payday</p><p className="mt-1 font-bold">{formatEUR(result.grossPerPeriod)}</p></div>
              <div><p className="text-xs text-[var(--muted)]">Take-home, annual</p><p className="mt-1 font-bold">{formatEUR(result.netAnnual)}</p></div>
              <div><p className="text-xs text-[var(--muted)]">Marginal rate</p><p className="mt-1 font-bold">{formatPct(result.marginalRate)}</p></div>
              <div><p className="text-xs text-[var(--muted)]">Effective tax + SV rate</p><p className="mt-1 font-bold">{formatPct(result.effectiveRate)}</p></div>
            </div>
            <p className="mt-4 text-xs leading-5 text-[var(--muted)]">
              Calendar year 2026 · Lohnsteuer (est.): {formatEUR(result.deLohnsteuerAnnual ?? 0)} a year
              {result.deMidijob ? " · Midijob (Übergangsbereich) — reduced social-insurance bases apply, see below." : ""}
            </p>
          </section>

          <Breakdown lines={result.lines} netAnnual={result.netAnnual} netPerPeriod={result.netPerPeriod} periodLabel={FREQUENCY_LABELS[freq].toLowerCase()} format={formatEUR} />

          {embedded ? (
            <p className="mt-5 text-sm leading-6 text-[var(--muted)]">
              Dataset {result.datasetVersion} · Verified {result.verifiedAt}.{" "}
              <a href="/calculators/germany-take-home-pay" className="font-semibold text-[var(--ink)] underline underline-offset-2">
                Open the full calculator
              </a>
            </p>
          ) : (
            <>
              <h2 className="mt-10 text-lg font-bold">Same salary, every pay frequency</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">Monthly figures are the annual PAP amounts divided by 12 — a payroll run computes the monthly Lohnsteuer directly from the monthly zvE, so a payslip can differ by a few euros over the year.</p>
              <FrequencyTable rows={freqRows} format={formatEUR} />

              <AssumptionsPanel
                datasetVersion={result.datasetVersion}
                verifiedAt={result.verifiedAt}
                taxYear={result.taxYear}
                sources={result.sources}
                assumptions={result.assumptions}
                exclusions={result.exclusions}
                warnings={result.warnings}
                footerNote="This is an estimate based on the rules above, not tax advice and not a guarantee of your actual pay. Your employer's payroll system, benefits and tax class can change the result. For an authoritative check, compare against your payslip or use the BMF online calculator (bmf-steuerrechner.de)."
              />
            </>
          )}
        </>
      ) : (
        <p role="alert" className="mt-6 text-sm leading-6 text-red-700">
          {error ?? "Enter a valid salary above €0 to see your estimated take-home pay."}
        </p>
      )}

      {!embedded && (
        <section className="mt-10 text-sm leading-7 text-[var(--muted)]">
          <h2 className="text-lg font-bold text-[var(--ink)]">How it works</h2>
          <p className="mt-2">German wage tax is not the §32a tariff applied to your gross pay. Your employer&apos;s payroll follows the BMF Programmablaufplan (PAP): gross pay minus the €1,230 Arbeitnehmer-Pauschbetrag, the €36 Sonderausgaben-Pauschbetrag and the Vorsorgepauschale gives the zvE (zu versteuerndes Einkommen), and the §32a tariff is applied to that. The Vorsorgepauschale is not your actual social insurance — its health part uses the reduced KV rate of 7.0% (not the 7.3% you actually pay) plus half the Zusatzbeitrag and your care-insurance rate, and the unemployment part is only added when the total stays within €1,900. That is why the BMF&apos;s printed table (Anlage 2) gives a higher Lohnsteuer than the machine PAP: the tables ignore the childless care-insurance surcharge inside the Vorsorgepauschale. On €60,000 in Steuerklasse I the machine PAP gives €9,389 of Lohnsteuer and €37,561 net a year; the table gives €9,514. This calculator implements the machine PAP.</p>
          <p className="mt-3">Your Steuerklasse changes the tariff, not the rates: Kl. I, II and IV use the Grundtarif (nothing up to the €12,348 Grundfreibetrag, then 14% rising to 24%, 42% and 45%); Kl. III uses the Splittingtarif (twice the tax on half your zvE — so a married earner in Kl. III pays much less withholding, and their spouse in Kl. V pays correspondingly more, with no Grundfreibetrag at all); Kl. VI, for a second job, uses a separate formula that this calculator does not implement yet. The Solidaritätszuschlag is 5.5% of your Lohnsteuer, but only when the Lohnsteuer is above €20,350 (€40,700 in Kl. III), with a Gleitzone that softens the jump. Church tax, if you pay it, is 8% of the Lohnsteuer in Bayern and Baden-Württemberg and 9% elsewhere — and both Soli and church tax are computed on a fictitious Lohnsteuer that deducts the Kinderfreibetrag (€4,878 per child per parent) from your zvE first.</p>
          <p className="mt-3">Social insurance is four separate branches with two ceilings: pension (RV, 9.3%) and unemployment (AV, 1.3%) stop at €101,400 a year; health (KV, 7.3% plus half your fund&apos;s Zusatzbeitrag) and care (PV, 1.8% with children, 2.4% childless from age 23, less per extra child under 25) stop at €69,750 a year. Above the €77,400 Jahresarbeitsentgeltgrenze you may choose private health insurance instead — that is not modelled here. If your monthly pay is €603 or less you are in a Minijob, a separate regime this calculator does not cover; between €603.01 and €2,000 a month you are in a Midijob (Übergangsbereich), where social insurance is charged on reduced bases (factor F 2026 = 0.6619) so the employee share starts near zero and rises to the regular split at €2,000. There is no statutory overtime premium in Germany — the rate is whatever your contract or Tarifvertrag says — and no statutory 13th month.</p>
        </section>
      )}
    </CalculatorShell>
  );
}
