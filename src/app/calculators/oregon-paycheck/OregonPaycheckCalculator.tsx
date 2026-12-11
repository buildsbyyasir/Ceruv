"use client";

import { useMemo, useState } from "react";
import { formatUSD, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { oregonPaycheck } from "@/lib/tax/us-states-d";
import type { FilingStatus } from "@/lib/tax/us-2026";
import { CalculatorShell, Field, GradientBanner, VisualBreakdownBar, SEGMENT_COLORS, cardClass, cardTitleClass, columnTitleClass, inputClass, primaryButtonClass, scrollToResults, secondaryButtonClass, selectClass } from "@/components/calculator/CalculatorShell";
import { Breakdown } from "@/components/calculator/Breakdown";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";
import { ExportPanel } from "@/components/calculator/ExportPanel";
import { FaqAccordion } from "@/components/calculator/FaqAccordion";

const FREQUENCIES: Frequency[] = ["weekly", "biweekly", "semimonthly", "monthly"];
const ALL_STATES = [
  { href: "/calculators/north-carolina-paycheck", name: "North Carolina" },
  { href: "/calculators/tennessee-paycheck", name: "Tennessee" },
  { href: "/calculators/south-carolina-paycheck", name: "South Carolina" },
  { href: "/calculators/indiana-paycheck", name: "Indiana" },
  { href: "/calculators/ohio-paycheck", name: "Ohio" },
  { href: "/calculators/virginia-paycheck", name: "Virginia" },
  { href: "/calculators/california-paycheck", name: "California" },
  { href: "/calculators/michigan-paycheck", name: "Michigan" },
  { href: "/calculators/maryland-paycheck", name: "Maryland" },
  { href: "/calculators/missouri-paycheck", name: "Missouri" },
  { href: "/calculators/oklahoma-paycheck", name: "Oklahoma" },
  { href: "/calculators/texas-paycheck", name: "Texas" },
  { href: "/calculators/florida-paycheck", name: "Florida" },
  { href: "/calculators/illinois-paycheck", name: "Illinois" },
  { href: "/calculators/georgia-paycheck", name: "Georgia" },
  { href: "/calculators/colorado-paycheck", name: "Colorado" },
  { href: "/calculators/oregon-paycheck", name: "Oregon" },
  { href: "/calculators/minnesota-paycheck", name: "Minnesota" },
  { href: "/calculators/pennsylvania-paycheck", name: "Pennsylvania" },
  { href: "/calculators/new-jersey-paycheck", name: "New Jersey" },
];
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function OregonPaycheckCalculator() {
  const [payType, setPayType] = useState<"salary" | "hourly">("salary");
  const [salary, setSalary] = useState("65000");
  const [hourlyRate, setHourlyRate] = useState("25");
  const [regHours, setRegHours] = useState("40");
  const [otHours, setOtHours] = useState("5");
  const [freq, setFreq] = useState<Frequency>("biweekly");
  const [status, setStatus] = useState<FilingStatus>("single");
  const [ytd, setYtd] = useState("0");
  const [k401Pct, setK401Pct] = useState("0");
  const [metroPortland, setMetroPortland] = useState(false);
  const [multnomahPortland, setMultnomahPortland] = useState(false);

  const annualGross = useMemo(() => {
    if (payType === "salary") return num(salary);
    return Math.round((num(hourlyRate) * num(regHours) + num(hourlyRate) * 1.5 * num(otHours)) * 52 * 100) / 100;
  }, [payType, salary, hourlyRate, regHours, otHours]);

  const result = useMemo(() => {
    if (annualGross <= 0) return null;
    try {
      return oregonPaycheck({
        grossAnnual: annualGross,
        frequency: freq,
        status,
        ytdWagesBefore: num(ytd),
        preTax401kAnnual: (annualGross * num(k401Pct)) / 100,
        metroPortland,
        multnomahPortland,
      });
    } catch {
      return null;
    }
  }, [annualGross, freq, status, ytd, k401Pct, metroPortland, multnomahPortland]);

  const orPayrollPerPeriod = result
    ? result.lines.filter((l) => /transit|paid leave/i.test(l.label)).reduce((n, l) => n + l.amountPerPeriod, 0)
    : 0;

  const resetForm = () => {
    setPayType("salary");
    setSalary("65000");
    setHourlyRate("25");
    setRegHours("40");
    setOtHours("5");
    setFreq("biweekly");
    setStatus("single");
    setYtd("0");
    setK401Pct("0");
    setMetroPortland(false);
    setMultnomahPortland(false);
  };

  return (
    <CalculatorShell
      title="Oregon Paycheck Calculator"
      heading="Oregon Paycheck Calculator"
      badge="100% Free • No Account Required • Verified Oregon 2026 Rules"
      intro="See what lands in your bank account from an Oregon paycheck — federal tax, Social Security and Medicare, Oregon's graduated income tax, the Statewide Transit Tax and Paid Leave Oregon, broken down line by line."
      breadcrumb="Oregon paycheck"
      related={[
        { href: "/calculators/paycheck", name: "US paycheck calculator" },
        { href: "/calculators/hourly-pay", name: "Hourly pay calculator" },
        { href: "/calculators/overtime", name: "Overtime calculator" },
        { href: "/calculators/pay-raise", name: "Pay raise calculator" },
        { href: "/calculators/bonus", name: "Bonus calculator" },
        ...ALL_STATES.filter((s) => s.href !== "/calculators/oregon-paycheck").map((s) => ({ href: s.href, name: `${s.name} paycheck calculator` })),
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className={columnTitleClass}>Pay &amp; Hours Input</h2>
          <section className={`mt-4 ${cardClass} p-6`} aria-label="Oregon paycheck inputs">
            <h3 className={cardTitleClass}>Enter Your Oregon Pay Details</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Field label="Change state" htmlFor="change-state" hint="Pick another state to switch.">
                <select id="change-state" value="/calculators/oregon-paycheck" onChange={(e) => { if (e.target.value) window.location.assign(e.target.value); }} className={selectClass}>
                  {ALL_STATES.map((s) => <option key={s.href} value={s.href}>{s.name}</option>)}
                </select>
              </Field>
              <Field label="Pay type" htmlFor="paytype">
                <select id="paytype" value={payType} onChange={(e) => setPayType(e.target.value as "salary" | "hourly")} className={selectClass}>
                  <option value="salary">Annual salary</option>
                  <option value="hourly">Hourly rate</option>
                </select>
              </Field>
              {payType === "salary" ? (
                <Field label="Annual salary (USD)" htmlFor="salary">
                  <input id="salary" inputMode="decimal" value={salary} onChange={(e) => setSalary(e.target.value)} className={inputClass} />
                </Field>
              ) : (
                <>
                  <Field label="Hourly rate (USD)" htmlFor="rate">
                    <input id="rate" inputMode="decimal" value={hourlyRate} onChange={(e) => setHourlyRate(e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="Regular hours per week" htmlFor="reghours">
                    <input id="reghours" inputMode="decimal" value={regHours} onChange={(e) => setRegHours(e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="Overtime hours per week (1.5×)" htmlFor="othours" hint="Hours over 40 in a workweek, paid at time-and-a-half (FLSA).">
                    <input id="othours" inputMode="decimal" value={otHours} onChange={(e) => setOtHours(e.target.value)} className={inputClass} />
                  </Field>
                </>
              )}
              <Field label="Pay frequency" htmlFor="freq">
                <select id="freq" value={freq} onChange={(e) => setFreq(e.target.value as Frequency)} className={selectClass}>
                  {FREQUENCIES.map((f) => <option key={f} value={f}>{FREQUENCY_LABELS[f]}</option>)}
                </select>
              </Field>
              <Field label="Filing status" htmlFor="status">
                <select id="status" value={status} onChange={(e) => setStatus(e.target.value as FilingStatus)} className={selectClass}>
                  <option value="single">Single</option>
                  <option value="married-joint">Married filing jointly</option>
                  <option value="head-of-household">Head of household</option>
                  <option value="married-separate">Married filing separately</option>
                </select>
              </Field>
              <Field label="Wages already paid this year, same employer (USD)" htmlFor="ytd" hint="Used for the Social Security wage-base cap ($184,500) and Additional Medicare threshold. Leave 0 in January.">
                <input id="ytd" inputMode="decimal" value={ytd} onChange={(e) => setYtd(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Pre-tax 401(k) contribution (% of salary)" htmlFor="k401" hint="Lowers federal and Oregon withholding wages. Still subject to Social Security and Medicare.">
                <input id="k401" inputMode="decimal" value={k401Pct} onChange={(e) => setK401Pct(e.target.value)} className={inputClass} />
              </Field>
            </div>
            <div className="mt-5 space-y-3 border-t border-[#e6eaf0] pt-5">
              <p className="text-sm font-semibold text-[#0f1524]">Portland-area local taxes (off by default)</p>
              <label className="flex items-start gap-3 text-sm leading-6 text-[#4b5563]">
                <input type="checkbox" checked={metroPortland} onChange={(e) => setMetroPortland(e.target.checked)} className="mt-1.5 h-4 w-4 accent-[#4f46e5]" />
                <span><strong className="text-[#0f1524]">Live or work in the Portland Metro area (SHS)</strong> — adds Metro&apos;s Supportive Housing Services tax: 1% of Oregon taxable income over $128,000 single / $205,000 joint.</span>
              </label>
              <label className="flex items-start gap-3 text-sm leading-6 text-[#4b5563]">
                <input type="checkbox" checked={multnomahPortland} onChange={(e) => setMultnomahPortland(e.target.checked)} className="mt-1.5 h-4 w-4 accent-[#4f46e5]" />
                <span><strong className="text-[#0f1524]">Live or work in Multnomah County (PFA)</strong> — adds Multnomah County&apos;s Preschool for All tax: 1.5% over $125,000 single / $200,000 joint, plus another 1.5% over $250,000 / $400,000.</span>
              </label>
              <p className="text-xs leading-5 text-[#4b5563]">Most Oregon workers earn below these thresholds and owe neither local tax. The Portland Arts Tax is not included — it is an annual lump sum paid directly to the city, not a paycheck deduction.</p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" className={primaryButtonClass} onClick={scrollToResults}>
                Calculate Take-Home Pay
              </button>
              <button type="button" className={secondaryButtonClass} onClick={resetForm}>
                Reset Form
              </button>
            </div>
          </section>
        </div>

        <div id="calculator-results">
          <h2 className={columnTitleClass}>Calculation Results &amp; Breakdown</h2>
          {result ? (
            <div className={`mt-4 ${cardClass} p-6`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className={cardTitleClass}>Earnings Breakdown</h3>
                <span className="rounded-full bg-[#f4f6fa] px-3 py-1 text-xs font-semibold text-[#4b5563]">{FREQUENCY_LABELS[freq]} Summary</span>
              </div>
              <div className="mt-4">
                <GradientBanner
                  label={<>Estimated take-home pay · per {FREQUENCY_LABELS[freq].toLowerCase()}</>}
                  value={<>{formatUSD(result.netPerPeriod)}</>}
                  stats={[
                    { label: <>Gross per paycheck</>, value: <>{formatUSD(result.grossPerPeriod)}</> },
                    { label: <>Take-home, annual</>, value: <>{formatUSD(result.netAnnual)}</> },
                    { label: <>Oregon tax, annual</>, value: <>{formatUSD(result.stateTaxAnnual)}</> },
                    { label: <>Oregon liability, annual</>, value: <>{formatUSD(result.stateLiabilityAnnual)}</> },
                  ]}
                  footnote={<>Annual federal tax liability (est.): {formatUSD(result.federalLiabilityAnnual)} · Federal withheld over the year (est.): {formatUSD(result.federalWithholdingAnnual)}
                    {result.ssCapPaycheck ? ` · Social Security cap reached in paycheck #${result.ssCapPaycheck} — later paychecks are larger.` : " · Social Security cap not reached this year."}</>}
                />
              </div>
              {result.warnings.length > 0 && (
                <div role="alert" className="mt-6 rounded-[14px] border border-amber-300 bg-amber-50 p-5 text-sm leading-6">
                  <p className="font-bold text-[#0f1524]">Please read before relying on this result</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-[#4b5563]">
                    {result.warnings.map((w, i) => <li key={i}>{w}</li>)}
                  </ul>
                </div>
              )}
              <Breakdown plain lines={result.lines} netAnnual={result.netAnnual} netPerPeriod={result.netPerPeriod} periodLabel={FREQUENCY_LABELS[freq].toLowerCase()} />
              <VisualBreakdownBar
                title="Visual Breakdown"
                rightLabel="Net Take-Home"
                rightValue={formatUSD(result.netAnnual)}
                segments={[
                  { label: "Take-home", value: result.netAnnual, color: SEGMENT_COLORS.indigo, display: formatUSD(result.netAnnual) },
                  { label: "Taxes", value: result.lines.filter((l) => l.kind === "tax").reduce((n, l) => n + l.amountAnnual, 0), color: SEGMENT_COLORS.rose, display: formatUSD(result.lines.filter((l) => l.kind === "tax").reduce((n, l) => n + l.amountAnnual, 0)) },
                  { label: "Deductions", value: result.lines.filter((l) => l.kind === "deduction").reduce((n, l) => n + l.amountAnnual, 0), color: SEGMENT_COLORS.amber, display: formatUSD(result.lines.filter((l) => l.kind === "deduction").reduce((n, l) => n + l.amountAnnual, 0)) },
                ]}
              />
              <section className="mt-6 rounded-[14px] border border-[#e6eaf0] bg-[#e4e9fd] p-5 text-sm leading-6" aria-label="Oregon tax table disclosure">
                <p className="font-bold text-[#0f1524]">A note on Oregon taxable income below $50,000</p>
                <p className="mt-1 text-[#4b5563]">
                  This calculator estimates your Oregon tax from the 2026 rate schedule (4.75%, 6.75%, 8.75%, 9.9%). On a filed return, Oregon taxable income below $50,000 uses the Oregon Department of Revenue Tax Table instead of the formula, so the filed-return figure may differ from this estimate by a few dollars. The headline above is an annual-liability estimate: your employer&apos;s per-paycheck withholding is computed differently (IRS Publication 15-T for federal tax; DOR Form 150-206-436 for Oregon) and will usually differ by a few dollars per check.
                </p>
              </section>
              <div className="mt-6 border-t border-[#e6eaf0] pt-5">
                <ExportPanel
                  bare
                  hideLines
                  title="Oregon Paycheck Calculator — Your take-home pay estimate"
                  filename="ceruv-oregon-paycheck-2026-take-home"
                  url="https://ceruv.com/calculators/oregon-paycheck"
                  lines={[
                    { label: "Take-home pay per paycheck", value: formatUSD(result.netPerPeriod) },
                    { label: "Take-home pay per year", value: formatUSD(result.netAnnual) },
                    { label: "Gross pay per paycheck", value: formatUSD(result.grossPerPeriod) },
                    { label: "Gross pay per year", value: formatUSD(result.grossAnnual) },
                    { label: "Federal income tax withheld (Pub. 15-T) per paycheck", value: formatUSD(result.federalWithholdingPerPeriod) },
                    { label: "Federal income tax withheld (Pub. 15-T) per year", value: formatUSD(result.federalWithholdingAnnual) },
                    { label: "Annual federal tax liability (est.) — separate from withholding", value: formatUSD(result.federalLiabilityAnnual) },
                    { label: "Social Security per paycheck", value: formatUSD(result.socialSecurityPerPeriod) },
                    { label: "Medicare per paycheck", value: formatUSD(result.medicarePerPeriod + result.additionalMedicarePerPeriod) },
                    { label: `Oregon income tax (${result.stateTaxKind}) per paycheck — 4.75% to 9.9% graduated rates, federal-tax subtraction capped at $8,750`, value: formatUSD(result.stateTaxPerPeriod) },
                    { label: "Oregon income tax per year", value: formatUSD(result.stateTaxAnnual) },
                    { label: "Oregon Statewide Transit Tax (0.1%) + Paid Leave Oregon (0.6% employee) per paycheck", value: formatUSD(orPayrollPerPeriod) },
                  ]}
                />
              </div>
            </div>
          ) : (
            <p role="alert" className="mt-4 text-sm text-red-700">Enter a valid salary or hourly rate above $0 to see your estimated take-home pay.</p>
          )}
        </div>
      </div>

      {result && (
        <AssumptionsPanel
          datasetVersion={result.datasetVersion}
          verifiedAt={result.verifiedAt}
          taxYear={2026}
          sources={result.sources}
          assumptions={[
            "W-2 employee, one job, no W-4 Step 2 box, no Step 3 credits or Step 4 amounts.",
            "Gross pay is treated as federal AGI (less any pre-tax 401(k) entered).",
            "Oregon tax is an annual-liability estimate: Oregon taxable income is gross less the federal tax actually owed (capped at $8,750, phased out to $0 at $145,000 single / $290,000 married wages) less the Oregon standard deduction ($2,910 single, $5,820 joint, $4,685 head of household), taxed at Charts S/J.",
            "Statewide Transit Tax is 0.1% of all wages with no cap; Paid Leave Oregon employee share is 0.6% of wages up to $184,500.",
            "Portland local taxes apply only when the toggles are on: Metro SHS 1% over $128,000 single / $205,000 joint; Multnomah PFA 1.5% over $125,000 / $200,000 plus 1.5% over $250,000 / $400,000, on Oregon taxable income.",
            "Hourly pay annualises the entered week over 52 weeks; real overtime varies week to week.",
          ]}
          exclusions={[
            "The Oregon DOR Tax Table for Oregon taxable income below $50,000 — the filed return uses the table, and the formula result may differ by a few dollars (see the note above).",
            "The Portland Arts Tax — an annual lump sum paid directly to the city, not a paycheck deduction, and not included in this calculator.",
            "Oregon credits other than the $263 per-allowance exemption credit.",
            "Bonuses and supplemental wages (Oregon withholding on a separately-paid bonus may use a flat 8% — see the bonus calculator).",
            "Age 65+ / blindness additions to the federal standard deduction.",
          ]}
          warnings={result.warnings}
        />
      )}

      <section className="mt-10 text-sm leading-7 text-[#4b5563]">
        <h2 className="text-2xl font-bold text-[#0f1524]">How it works</h2>
        <p className="mt-3">Your gross pay is split by pay frequency. Federal tax is figured from the 2026 brackets on your taxable income (gross less the federal standard deduction: $16,100 single, $32,200 joint, $24,150 head of household). Social Security (6.2%) applies only to the first $184,500 of wages in 2026, so paychecks after the cap are larger; Medicare (1.45%) applies to all wages, plus 0.9% Additional Medicare on wages over $200,000. Oregon then lets you subtract the federal tax you owe — capped at $8,750 a year, phasing out to $0 once wages reach $145,000 single ($290,000 married) — and the Oregon standard deduction, before applying its four graduated rates: 4.75% up to $4,550, 6.75% to $11,400, 8.75% to $125,000, and 9.9% above that (single; joint thresholds are doubled). Two more employee deductions come out of every Oregon paycheck: the Statewide Transit Tax at 0.1% of all wages, and Paid Leave Oregon at 0.6% of wages up to $184,500.</p>
        <h2 className="mt-8 text-lg font-bold text-[#0f1524]">Worked example — $65,000, single, biweekly</h2>
        <p className="mt-3">Gross $2,500.00 per paycheck. Federal tax $5,620.00 a year, Oregon tax $4,622.13 (on $56,470 of Oregon taxable income: $65,000 less $5,620 federal tax less the $2,910 standard deduction), Social Security $4,030.00, Medicare $942.50, Statewide Transit Tax $65.00, Paid Leave Oregon $390.00 — take-home <strong className="text-[#0f1524]">$1,897.32</strong> per paycheck, $49,330.37 a year. The same $220,000 earner in Portland with both local toggles on would owe another $890.90 of Metro SHS tax and $1,381.35 of Multnomah PFA tax — $2,272.25 combined.</p>
        <h2 className="mt-8 text-lg font-bold text-[#0f1524]">Oregon, at a glance (2026)</h2>
        <p className="mt-3">Income tax 4.75% / 6.75% / 8.75% / 9.9% · Oregon standard deduction $2,910 single / $5,820 joint / $4,685 head of household · Federal-tax subtraction capped at $8,750, phased out by wages · Statewide Transit Tax 0.1% · Paid Leave Oregon 0.6% employee share · Metro SHS 1% over $128,000 single / $205,000 joint · Multnomah PFA 1.5% over $125,000 / $200,000 · No general sales tax · No local income tax outside the Portland area.</p>
      </section>

      <section className="mt-12" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-[#0f1524]">Frequently Asked Questions</h2>
        <FaqAccordion
          items={[
            { q: "How much tax comes out of my paycheck in Oregon?", a: "It depends on your pay and filing status, but Oregon is a high-income-tax state with no sales tax to offset it. On a $65,000 salary as a single filer, about $15,670 a year comes out — roughly $5,620 federal income tax, $4,622 Oregon income tax, $4,030 Social Security, $943 Medicare, plus $65 transit tax and $390 Paid Leave Oregon — leaving about $49,330 take-home. Enter your own pay above for your exact estimate." },
            { q: "Does Oregon have a state income tax?", a: "Yes. Oregon taxes income at four graduated rates — 4.75%, 6.75%, 8.75% and 9.9% for 2026 — and the top rate starts at $125,000 of Oregon taxable income for single filers ($250,000 joint). Oregon's standard deduction is small ($2,910 single / $5,820 joint), so most workers owe some Oregon tax. Oregon has no general sales tax." },
            { q: "What is the Oregon Statewide Transit Tax on my paycheck?", a: "It's 0.1% of your wages — $1 for every $1,000 — withheld from every Oregon employee's paycheck. On $65,000 that's $65 a year. It funds public transit statewide. It's separate from the TriMet transit tax, which your employer pays and which never comes out of your pay." },
            { q: "Do I pay extra tax if I live or work in Portland?", a: "Possibly, but only if you earn enough. Two local income taxes apply in the Portland area: Metro's Supportive Housing Services tax (1% on Oregon taxable income over $128,000 single / $205,000 joint in 2026) and Multnomah County's Preschool for All tax (1.5% over $125,000 single / $200,000 joint, rising to 3% over $250,000 / $400,000). Turn the Portland toggles on in the calculator above to include them. Most Oregon workers earn below these thresholds and owe neither. The Portland Arts Tax is not included — it is an annual lump sum, not a paycheck deduction." },
            { q: "Why is my actual paycheck different from this estimate?", a: "Because your employer withholds tax using your Form W-4 and the IRS Publication 15-T tables, while this calculator estimates the tax you'll owe for the year using the 2026 brackets. The two are close but rarely identical — a few dollars per check is normal. Pre-tax deductions (401(k), health premiums), allowances on your Oregon OR-W-4, bonuses, and overtime timing also move the number. Use this calculator to plan; use your pay stub for the final word." },
          ]}
        />
      </section>
    </CalculatorShell>
  );
}
