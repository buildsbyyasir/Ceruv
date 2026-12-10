"use client";

import { useMemo, useState } from "react";
import { formatJPY, formatPct, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { calculatePaycheck, type PaycheckResult } from "@/lib/tax/engine";
import { JP_PREFECTURE_LABELS, type JpPrefecture } from "@/lib/tax/jp-2026";
import { CalculatorShell, Field, GradientBanner, cardClass, cardTitleClass, columnTitleClass, inputClass, selectClass } from "@/components/calculator/CalculatorShell";
import { Breakdown, FrequencyTable } from "@/components/calculator/Breakdown";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";
import { ExportPanel } from "@/components/calculator/ExportPanel";

const FREQUENCIES: Frequency[] = ["monthly", "fortnightly", "weekly"];
const PREFECTURES: JpPrefecture[] = ["tokyo", "osaka", "hokkaido", "niigata", "saga", "other"];
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[¥,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function JapanTakeHomePayCalculator() {
  const [salary, setSalary] = useState("5000000");
  const [salaryBasis, setSalaryBasis] = useState<"annual" | "monthly">("annual");
  const [resident, setResident] = useState<"resident" | "non-resident">("resident");
  const [firstYear, setFirstYear] = useState<"no" | "yes">("no");
  const [age, setAge] = useState("30");
  const [prefecture, setPrefecture] = useState<JpPrefecture>("tokyo");
  const [customRate, setCustomRate] = useState("9.85");
  const [bonus, setBonus] = useState("0");
  const [bonusPayments, setBonusPayments] = useState("2");
  const [freq, setFreq] = useState<Frequency>("monthly");
  const [otHours, setOtHours] = useState("0");
  const [otOver60Hours, setOtOver60Hours] = useState("0");
  const [restDayHours, setRestDayHours] = useState("0");
  const [nightHours, setNightHours] = useState("0");
  const [otRate, setOtRate] = useState("3000");
  const [article36, setArticle36] = useState<"yes" | "no">("yes");

  const otHoursMonthly = num(otHours);
  const otOver60HoursMonthly = num(otOver60Hours);
  const restDayHoursMonthly = num(restDayHours);
  const nightHoursMonthly = num(nightHours);
  const otHourlyRate = num(otRate);
  const anyOt = otHoursMonthly + otOver60HoursMonthly + restDayHoursMonthly + nightHoursMonthly > 0;

  const annualGross = useMemo(() => {
    const s = num(salary);
    if (salaryBasis === "annual") return s;
    return s * 12;
  }, [salary, salaryBasis]);

  const buildInput = (frequency: Frequency) => ({
    countryCode: "JP" as const,
    taxYear: 2026,
    filingStatus: "single" as const, // Japan has no filing status for a single employee's tax; the JP adapter ignores this.
    annualGross,
    frequency,
    jpResident: resident === "resident",
    jpFirstYear: firstYear === "yes",
    jpAge: num(age, 30),
    jpPrefecture: prefecture,
    jpCustomHealthRatePercent: num(customRate, 9.85),
    jpBonusAnnual: num(bonus),
    jpBonusPayments: num(bonusPayments, 2),
    jpOtHoursMonthly: otHoursMonthly,
    jpOtOver60HoursMonthly: otOver60HoursMonthly,
    jpRestDayHoursMonthly: restDayHoursMonthly,
    jpNightHoursMonthly: nightHoursMonthly,
    jpOtHourlyRate: otHourlyRate,
    jpArticle36: article36 === "yes",
  });

  const { result, error } = useMemo<{ result: PaycheckResult | null; error: string | null }>(() => {
    if (salary.trim() === "" || annualGross <= 0) return { result: null, error: null };
    try {
      return { result: calculatePaycheck(buildInput(freq)), error: null };
    } catch (e) {
      return { result: null, error: e instanceof Error ? e.message : "This salary cannot be calculated." };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [annualGross, freq, resident, firstYear, age, prefecture, customRate, bonus, bonusPayments, otHoursMonthly, otOver60HoursMonthly, restDayHoursMonthly, nightHoursMonthly, otHourlyRate, article36]);

  const freqRows = useMemo(() => {
    if (!result) return [];
    return FREQUENCIES.map((f) => {
      try {
        const r = calculatePaycheck(buildInput(f));
        return { label: FREQUENCY_LABELS[f], gross: r.grossPerPeriod, net: r.netPerPeriod };
      } catch {
        return { label: FREQUENCY_LABELS[f], gross: 0, net: 0 };
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result, annualGross, resident, firstYear, age, prefecture, customRate, bonus, bonusPayments, otHoursMonthly, otOver60HoursMonthly, restDayHoursMonthly, nightHoursMonthly, otHourlyRate, article36]);

  const isResident = resident === "resident";

  return (
    <CalculatorShell
      title="Japan take-home pay calculator"
      intro="Enter your annual salary (nenshū) to see an estimated Japanese take-home pay (tedori) for calendar 2026: national income tax (shotokuzei) 5–45% + the 2.1% reconstruction surtax, the employment income deduction (minimum ¥740,000) and the basic deduction (¥1,040,000 at total income up to ¥4.89 million), resident tax (jūminzei) at a flat 10% on the prior year's income — ¥0 in your first year — social insurance (shakai hoken: Kyōkai Kenpo health, child levy, pension, care and employment insurance) and banded overtime (+25%, +50% beyond 60 hours a month, +35% on rest days, +25% at night). The monthly tax figure is the annual liability ÷ 12 — your employer withholds by the NTA withholding tables and settles the difference at the December year-end adjustment (nenmatsu chōsei)."
      breadcrumb="Japan · Take-home pay · Calendar 2026"
      related={[
        { href: "/calculators/india-take-home-pay", name: "India take-home pay calculator" },
        { href: "/calculators/singapore-take-home-pay", name: "Singapore take-home pay calculator" },
        { href: "/calculators/australia-take-home-pay", name: "Australia take-home pay calculator" },
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className={columnTitleClass}>Pay &amp; Tax Inputs</h2>
          <section className={`mt-4 ${cardClass} p-6`} aria-label="Take-home pay inputs">
            <h3 className={cardTitleClass}>Enter Your Salary &amp; Details</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Annual salary — nenshū (¥)" htmlFor="salary" hint="Your annual gross salary (the salary on your payslip, before any deductions). Bonus (shōyo) is entered separately below — it is taxed the same way, but social insurance on the bonus is capped. Enter the salary annually, or monthly and let the calculator annualise it × 12.">
            <input id="salary" inputMode="decimal" value={salary} onChange={(e) => setSalary(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Salary entered as" htmlFor="salarybasis">
            <select id="salarybasis" value={salaryBasis} onChange={(e) => setSalaryBasis(e.target.value as "annual" | "monthly")} className={selectClass}>
              <option value="annual">Annual salary</option>
              <option value="monthly">Monthly salary</option>
            </select>
          </Field>
          <Field label="Residency" htmlFor="resident" hint="Residents pay the progressive national tax (5–45% + 2.1% surtax) plus resident tax. Non-residents pay a flat 20.42% withholding on salary (NTA No.12006) — no deductions, no resident tax — and social insurance still applies when enrolled.">
            <select id="resident" value={resident} onChange={(e) => setResident(e.target.value as "resident" | "non-resident")} className={selectClass}>
              <option value="resident">Resident (progressive tax + resident tax)</option>
              <option value="non-resident">Non-resident (flat 20.42% withholding)</option>
            </select>
          </Field>
          {isResident && (
            <Field label="First year in Japan?" htmlFor="firstyear" hint="Resident tax (jūminzei) is charged on the PRIOR year's income, payable June–May — so a first-year employee pays ¥0 in year 1. It appears in year 2, based on this year's income (roughly ¥170,000–¥240,000 a year at typical salaries). Set this to 'Yes' if you arrived in Japan this year.">
              <select id="firstyear" value={firstYear} onChange={(e) => setFirstYear(e.target.value as "no" | "yes")} className={selectClass}>
                <option value="no">No — steady state (resident tax applies)</option>
                <option value="yes">Yes — first year (resident tax ¥0)</option>
              </select>
            </Field>
          )}
          <Field label="Age (years)" htmlFor="age" hint="Care insurance (kaigo hoken, 0.81% employee) is charged only at ages 40–64. Employees' pension stops at 70. Under 40, your social insurance is health 4.925% + child levy 0.115% + pension 9.15% + employment insurance 0.5% = 14.69% of pay in Tokyo.">
            <input id="age" inputMode="decimal" value={age} onChange={(e) => setAge(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Workplace prefecture — Kyōkai Kenpo health rate" htmlFor="prefecture" hint="The health insurance rate is set by the prefecture where your workplace is, not where you live — Tokyo 9.85%, Osaka 10.13%, Hokkaidō 10.28%, Niigata 9.21% (lowest), Saga 10.55% (highest) for FY2026. Only these five prefectures have verified rates in this engine; pick 'Other prefecture' and enter your rate for any other. Health insurance unions (kenpo kumiai) and mutual aid associations set their own rates — this engine is Kyōkai Kenpo only.">
            <select id="prefecture" value={prefecture} onChange={(e) => setPrefecture(e.target.value as JpPrefecture)} className={selectClass}>
              {PREFECTURES.map((p) => <option key={p} value={p}>{JP_PREFECTURE_LABELS[p]}</option>)}
            </select>
          </Field>
          {prefecture === "other" && (
            <Field label="Your Kyōkai Kenpo health rate (%)" htmlFor="customrate" hint="Your prefecture's FY2026 Kyōkai Kenpo health insurance rate, in percent — the total rate (employee + employer), e.g. 9.85 for Tokyo. The calculator charges you half of it. Find it on the Kyōkai Kenpo prefectural rates page.">
              <input id="customrate" inputMode="decimal" value={customRate} onChange={(e) => setCustomRate(e.target.value)} className={inputClass} />
            </Field>
          )}
          <Field label="Annual bonus — shōyo (¥)" htmlFor="bonus" hint="Your annual bonus, typically paid twice a year (summer + winter). It is included in the gross for income tax and resident tax. Social insurance on the bonus: health capped at ¥5,730,000/year cumulative, pension capped at ¥1,500,000 per payment. A payment made 4+ times a year is not a bonus for social-insurance purposes.">
            <input id="bonus" inputMode="decimal" value={bonus} onChange={(e) => setBonus(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Bonus payments per year" htmlFor="bonuspayments" hint="Sets the pension bonus cap (¥1,500,000 per payment). The usual pattern is 2 (summer + winter).">
            <select id="bonuspayments" value={bonusPayments} onChange={(e) => setBonusPayments(e.target.value)} className={selectClass}>
              <option value="1">1 payment a year</option>
              <option value="2">2 payments a year (summer + winter)</option>
              <option value="3">3 payments a year</option>
              <option value="4">4 payments a year</option>
            </select>
          </Field>
          <Field label="Pay frequency" htmlFor="freq" hint="Japanese salary is monthly as standard (12 equal payments + bonus). Monthly figures are the annual net ÷ 12 — an average.">
            <select id="freq" value={freq} onChange={(e) => setFreq(e.target.value as Frequency)} className={selectClass}>
              {FREQUENCIES.map((f) => <option key={f} value={f}>{FREQUENCY_LABELS[f]}</option>)}
            </select>
          </Field>
          <Field label="Overtime hours per month (up to 60 h, +25%)" htmlFor="othours" hint="Hours beyond the statutory 8 h/day or 40 h/week, up to 60 hours a month — paid at 125% of the normal hourly rate. Hours beyond 60 go in the next box. Overtime beyond statutory hours requires a written Article 36 (36-kyōtei) agreement; the cap is 45 hours a month and 360 hours a year.">
            <input id="othours" inputMode="decimal" value={otHours} onChange={(e) => setOtHours(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Overtime hours per month beyond 60 h (+50%)" htmlFor="otover60" hint="Overtime hours in the month beyond 60 — paid at 150% of the normal hourly rate. Even under a special-clause Article 36 agreement, overtime + rest-day work must stay under 100 hours in any single month.">
            <input id="otover60" inputMode="decimal" value={otOver60Hours} onChange={(e) => setOtOver60Hours(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Statutory rest-day hours per month (+35%)" htmlFor="restday" hint="Hours worked on a statutory rest day — paid at 135% of the normal hourly rate. At least 1 rest day a week (or 4 in 4 weeks) is required by law.">
            <input id="restday" inputMode="decimal" value={restDayHours} onChange={(e) => setRestDayHours(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Night hours per month, 22:00–05:00 (+25%)" htmlFor="night" hint="Hours worked between 22:00 and 05:00 — paid at 125% of the normal hourly rate, and the premium STACKS with overtime: overtime at night is 150%. Enter night hours that are also overtime in BOTH the overtime box and this one.">
            <input id="night" inputMode="decimal" value={nightHours} onChange={(e) => setNightHours(e.target.value)} className={inputClass} />
          </Field>
          {anyOt && (
            <>
              <Field label="Ordinary gross hourly rate (¥)" htmlFor="otrate" hint="The rate your overtime is calculated from — your normal hourly wage. Monthly salary ÷ (prescribed monthly working hours) is the usual basis.">
                <input id="otrate" inputMode="decimal" value={otRate} onChange={(e) => setOtRate(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Article 36 agreement in place?" htmlFor="article36" hint="Overtime beyond statutory hours / on rest days is PROHIBITED without a written Article 36 (36-kyōtei) agreement with the majority union or majority representative, filed with the Labour Standards Inspection Office. Breach is a criminal offence (up to 6 months / ¥300,000 fine).">
                <select id="article36" value={article36} onChange={(e) => setArticle36(e.target.value as "yes" | "no")} className={selectClass}>
                  <option value="yes">Yes — Article 36 agreement in place</option>
                  <option value="no">No — no Article 36 agreement</option>
                </select>
              </Field>
            </>
          )}
        </div>
          </section>
        </div>
        <div id="calculator-results">
          <h2 className={columnTitleClass}>Calculation Results &amp; Breakdown</h2>
          {result ? (
        <>
          <div className={`mt-4 ${cardClass} p-6`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className={cardTitleClass}>Earnings Breakdown</h3>
              <span className="rounded-full bg-[#f4f6fa] px-3 py-1 text-xs font-semibold text-[#4b5563]">Per {FREQUENCY_LABELS[freq]}</span>
            </div>
            <div className="mt-4">
              <GradientBanner
                label={`Estimated take-home pay (tedori) · per ${FREQUENCY_LABELS[freq].toLowerCase()} · calendar 2026 · ${isResident ? (firstYear === "yes" ? "resident, first year (no resident tax)" : "resident") : "non-resident (flat 20.42%)"}`}
                value={formatJPY(result.netPerPeriod)}
                secondary={{ label: "Take-home, annual", value: formatJPY(result.netAnnual) }}
                stats={[
                  { label: `Gross per ${FREQUENCY_LABELS[freq].toLowerCase()}`, value: formatJPY(result.grossPerPeriod) },
                  { label: "National income tax, annual", value: formatJPY(result.annualFederalLiability) },
                  { label: "Marginal rate", value: formatPct(result.marginalRate) },
                  { label: "Resident tax, annual", value: formatJPY(result.jpResidentTaxAnnual ?? 0) },
                ]}
                footnote={
                  <>
                    National income tax {formatJPY(result.jpIncomeTaxAnnual ?? 0)}/yr{(result.jpSurtaxAnnual ?? 0) > 0 ? ` + reconstruction surtax ${formatJPY(result.jpSurtaxAnnual ?? 0)}/yr` : ""} · Resident tax {formatJPY(result.jpResidentTaxAnnual ?? 0)}/yr · Social insurance {formatJPY(result.jpSiAnnual ?? 0)}/yr · Employer social insurance {formatJPY(result.jpSiEmployerAnnual ?? 0)}/yr (on top of your pay, never deducted)
                    {(result.jpBonusAnnual ?? 0) > 0 ? ` · Bonus ${formatJPY(result.jpBonusAnnual ?? 0)}/yr` : ""}
                    {(result.jpOtPayAnnual ?? 0) > 0 ? ` · Overtime pay ${formatJPY(result.jpOtPayAnnual ?? 0)}/yr` : ""}
                  </>
                }
              />
            </div>
            <Breakdown lines={result.lines} netAnnual={result.netAnnual} netPerPeriod={result.netPerPeriod} periodLabel={FREQUENCY_LABELS[freq].toLowerCase()} format={formatJPY} plain />
            <div className="mt-6 border-t border-[#e6eaf0] pt-5">
              <ExportPanel
                bare
                hideLines
                title="Japan Take-Home Pay Calculator"
                filename="ceruv-japan-take-home-pay-result"
                lines={[
                  { label: "Annual gross salary (JPY)", value: formatJPY(num(salary)) },
                  { label: "Residency", value: isResident ? (firstYear === "yes" ? "Resident, first year (no resident tax)" : "Resident") : "Non-resident (flat 20.42%)" },
                  { label: "Pay frequency", value: FREQUENCY_LABELS[freq] },
                  { label: `Gross per ${FREQUENCY_LABELS[freq].toLowerCase()}`, value: formatJPY(result.grossPerPeriod) },
                  { label: "Net per period", value: formatJPY(result.netPerPeriod) },
                  { label: "Net, annual", value: formatJPY(result.netAnnual) },
                  { label: "National income tax, annual", value: formatJPY(result.jpIncomeTaxAnnual ?? 0) },
                  { label: "Resident tax, annual", value: formatJPY(result.jpResidentTaxAnnual ?? 0) },
                  { label: "Social insurance, annual", value: formatJPY(result.jpSiAnnual ?? 0) },
                  { label: "Marginal rate", value: formatPct(result.marginalRate) },
                ]}
                url="https://ceruv.com/calculators/japan-take-home-pay"
              />
            </div>
          </div>

        </>
      ) : (
        <p role="alert" className="mt-4 text-sm leading-6 text-red-700">
          {error ?? "Enter a valid salary above ¥0 to see your estimated take-home pay."}
        </p>
      )}
        </div>
      </div>

      {result && (
        <>
          <h2 className="mt-10 text-2xl font-bold text-[#0f1524]">Same salary, every pay frequency</h2>
          <p className="mt-1 text-sm text-[#4b5563]">Monthly figures are the annual net ÷ 12 — an average. Japanese salary is monthly as standard (12 equal payments + bonus); the weekly and fortnightly figures are the annual figures divided by the periods. The monthly tax figure is the annual liability ÷ 12 — your employer withholds by the NTA withholding tables and settles the difference at the December year-end adjustment (nenmatsu chōsei); the final liability is settled then, or when you file your return.</p>
          <FrequencyTable rows={freqRows} format={formatJPY} />

          <AssumptionsPanel
            datasetVersion={result.datasetVersion}
            verifiedAt={result.verifiedAt}
            taxYear={result.taxYear}
            sources={result.sources}
            assumptions={result.assumptions}
            exclusions={result.exclusions}
            warnings={result.warnings}
            footerNote="This is an estimate based on the rules above, not tax advice and not a guarantee of your actual pay. Your employer's payroll system, health insurance union, pension plan and benefits can change the result. For an authoritative check, compare against your payslip (kyūyo meisai) or the National Tax Agency's guidance."
          />
        </>
      )}

      <section className="mt-10" aria-label="How the Japan take-home pay calculator works">
        <h2 className="text-2xl font-bold text-[#0f1524]">How it works</h2>
        <p className="mt-3 text-sm leading-7 text-[#4b5563]">Japanese take-home pay (tedori) is built in five steps. First, the gross: your annual salary (nenshū) plus any bonus (shōyo, typically twice a year, summer and winter) plus overtime pay at the banded statutory premiums — overtime up to 60 hours a month at 125% of the normal hourly rate, beyond 60 hours at 150%, statutory rest-day work at 135%, night work (22:00–05:00) at 125%, stacking so overtime at night is 150%. Second, social insurance (shakai hoken): health insurance (kenkō hoken) at the Kyōkai Kenpo rate for your workplace prefecture — Tokyo 9.85% in FY2026, so you pay 4.925% — plus the child &amp; childcare support levy (0.115% from April 2026), employees&apos; pension (kōsei nenkin, 9.15%) and employment insurance (koyō hoken, 0.5%), which together are 14.69% of pay in Tokyo under 40; at ages 40–64, care insurance (kaigo hoken, 0.81%) is added, making 15.50%. Your employer pays roughly the same again on top of your pay, plus a 0.36% child-rearing contribution.</p>
        <p className="mt-3">Third, national income tax (shotokuzei). Employment income is the gross minus the employment income deduction (kyūyo shotoku kōjo) — minimum ¥740,000 in 2026 and 2027, up from ¥650,000. Taxable income is employment income minus your social-insurance premiums (deductible in full) minus the basic deduction (kiso kōjo) — ¥1,040,000 in 2026 and 2027 at total income up to ¥4.89 million, so a salary of ¥1,780,000 or less pays no national income tax — rounded down to the nearest ¥1,000. The tax is then worked out by the NTA quick-calculation table (5% to ¥1,949,000, 10% to ¥3,299,000, 20% to ¥6,949,000, 23% to ¥8,999,000, 33% to ¥17,999,000, 40% to ¥39,999,000, 45% above), plus the reconstruction surtax of 2.1% of the tax. This is the annual liability: your employer withholds monthly by the NTA withholding tables and settles the difference at the December year-end adjustment (nenmatsu chōsei) — and because the 2026 deduction increases only took effect on 1 December 2026, January–November withholding used the old figures, so the difference comes back in December.</p>
        <p className="mt-3">Fourth, resident tax (jūminzei): a flat 10% of a taxable base worked out with the resident-tax basic deduction (¥430,000, not the ¥1,040,000 national one), minus the adjustment deduction (chōsei kōjo) plus a per-capita levy of about ¥5,000 a year. The adjustment deduction is 5% of a FIXED statutory ¥50,000 difference between the two sets of personal deductions — not the actual 2026 difference of ¥610,000 — so for a single person with no dependents it is ¥2,500 at almost any salary. Resident tax is charged on the prior year&apos;s income and payable June to May, so a first-year employee pays ¥0 in year 1 — the single biggest surprise for new arrivals, worth roughly ¥170,000–¥240,000 a year at typical salaries. Fifth, take-home is gross minus social insurance, national tax and resident tax.</p>
        <p className="mt-3">Three Japanese traps this calculator handles explicitly. The standard monthly remuneration: social-insurance premiums are charged on SMR grades, not on exact pay — this engine approximates SMR by your actual monthly pay and says so, rather than silently presenting grade-based premiums. The first-year resident-tax trap: most calculators either ignore resident tax or charge it in year 1 — both are wrong. And the prefecture trap: the health insurance rate is set by the prefecture where your workplace is (Tokyo 9.85%, Osaka 10.13%, Hokkaidō 10.28%, Niigata 9.21%, Saga 10.55% in FY2026) — a national average rate is wrong for most people, and health insurance unions set their own rates entirely. Non-residents are a separate mode: a flat 20.42% withholding on salary (NTA No.12006), no deductions, no resident tax — never the resident rates.</p>
      </section>

      <section className="mt-10" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-[#0f1524]">Frequently asked questions</h2>
        <div className="mt-4 space-y-5 text-sm leading-7 text-[#4b5563]">
          <div><h3 className="font-bold text-[#0f1524]">What is resident tax (jūminzei)?</h3><p>Resident tax is levied by your prefecture and city on the previous year&apos;s income: 10% of taxable income plus a ¥5,000 per-capita levy. In your first year in Japan you pay none.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">What is the reconstruction surtax?</h3><p>A 2.1% surcharge on national income tax for reconstruction after the 2011 earthquake.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">How is social insurance worked out?</h3><p>Health insurance about 10% + pension 9.15% + employment insurance 0.55%, split between you and your employer.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">Is overtime paid at a higher rate?</h3><p>Overtime pays 25% more for hours over 8 a day or 40 a week, and 50% more for night work (10pm–5am) and holidays.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">What is the year-end adjustment (nenmatsu chōsei)?</h3><p>Your employer settles the difference between the tax withheld during the year and your final liability in December.</p></div>
        </div>
      </section>
    </CalculatorShell>
  );
}
