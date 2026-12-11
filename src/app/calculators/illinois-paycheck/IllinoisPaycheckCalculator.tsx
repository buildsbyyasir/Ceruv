"use client";

import { useMemo, useState } from "react";
import { formatUSD, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { illinoisPaycheck } from "@/lib/tax/us-states-c";
import type { FilingStatus } from "@/lib/tax/us-2026";
import { CalculatorShell, Field, inputClass, selectClass, GradientBanner, VisualBreakdownBar, SEGMENT_COLORS, cardClass, cardTitleClass, columnTitleClass, primaryButtonClass, scrollToResults, secondaryButtonClass } from "@/components/calculator/CalculatorShell";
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
  { href: "/calculators/new-jersey-paycheck", name: "New Jersey" }
];
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function IllinoisPaycheckCalculator() {
  const [payType, setPayType] = useState<"salary" | "hourly">("salary");
  const [salary, setSalary] = useState("65000");
  const [hourlyRate, setHourlyRate] = useState("20");
  const [regHours, setRegHours] = useState("40");
  const [otHours, setOtHours] = useState("5");
  const [freq, setFreq] = useState<Frequency>("biweekly");
  const [status, setStatus] = useState<FilingStatus>("single");
  const [ytd, setYtd] = useState("0");
  const [k401Pct, setK401Pct] = useState("0");
  const [exemptions, setExemptions] = useState("1");
  const [ageBlind, setAgeBlind] = useState("0");

  const annualGross = useMemo(() => {
    if (payType === "salary") return num(salary);
    return Math.round((num(hourlyRate) * num(regHours) + num(hourlyRate) * 1.5 * num(otHours)) * 52 * 100) / 100;
  }, [payType, salary, hourlyRate, regHours, otHours]);

  const result = useMemo(() => {
    if (annualGross <= 0) return null;
    try {
      return illinoisPaycheck({
        grossAnnual: annualGross,
        frequency: freq,
        status,
        ytdWagesBefore: num(ytd),
        preTax401kAnnual: (annualGross * num(k401Pct)) / 100,
        exemptions: Math.floor(num(exemptions)),
        ageBlindExemptions: Math.floor(num(ageBlind)),
      });
    } catch {
      return null;
    }
  }, [annualGross, freq, status, ytd, k401Pct, exemptions, ageBlind]);

  const resetForm = () => {
    setPayType("salary");
    setSalary("65000");
    setHourlyRate("20");
    setRegHours("40");
    setOtHours("5");
    setFreq("biweekly");
    setStatus("single");
    setYtd("0");
    setK401Pct("0");
    setExemptions("1");
    setAgeBlind("0");
  };

  return (
    <CalculatorShell
      title="Illinois Paycheck Calculator"
      heading="Illinois Paycheck Calculator"
      badge="100% Free • No Account Required • Verified Illinois 2026 Rules"
      intro="See what lands in your bank account from an Illinois paycheck — federal withholding, Social Security and Medicare, and Illinois’ flat 4.95% tax, broken down line by line."
      breadcrumb="Illinois paycheck"
      related={[
        { href: "/calculators/paycheck", name: "US paycheck calculator" },
        { href: "/calculators/hourly-pay", name: "Hourly pay calculator" },
        { href: "/calculators/overtime", name: "Overtime calculator" },
        { href: "/calculators/pay-raise", name: "Pay raise calculator" },
        { href: "/calculators/bonus", name: "Bonus calculator" },
        ...ALL_STATES.filter((s) => s.href !== "/calculators/illinois-paycheck").map((s) => ({ href: s.href, name: `${s.name} paycheck calculator` })),
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
      <div>
        <h2 className={columnTitleClass}>Pay &amp; Hours Input</h2>
        <section className={`mt-4 ${cardClass} p-6`} aria-label="Illinois paycheck inputs">
          <h3 className={cardTitleClass}>Enter Your Illinois Pay Details</h3>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Change state" htmlFor="change-state" hint="Pick another state to switch.">
            <select id="change-state" value="/calculators/illinois-paycheck" onChange={(e) => { if (e.target.value) window.location.assign(e.target.value); }} className={selectClass}>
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
<Field label="Illinois exemptions (IL-W-4 Line 1)" htmlFor="exemptions" hint="Each exemption is $2,925 a year off taxable wages for Illinois withholding. Default 1.">
                <input id="exemptions" inputMode="decimal" value={exemptions} onChange={(e) => setExemptions(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Age 65+ / blind exemptions (IL-W-4 Line 2)" htmlFor="ageblind" hint="Each adds $1,000 a year. Default 0.">
                <input id="ageblind" inputMode="decimal" value={ageBlind} onChange={(e) => setAgeBlind(e.target.value)} className={inputClass} />
              </Field>
          <Field label="Wages already paid this year, same employer (USD)" htmlFor="ytd" hint="Used for the Social Security wage-base cap ($184,500) and Additional Medicare threshold. Leave 0 in January.">
            <input id="ytd" inputMode="decimal" value={ytd} onChange={(e) => setYtd(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Pre-tax 401(k) contribution (% of salary)" htmlFor="k401" hint="Lowers federal withholding wages. Still subject to Social Security and Medicare.">
            <input id="k401" inputMode="decimal" value={k401Pct} onChange={(e) => setK401Pct(e.target.value)} className={inputClass} />
          </Field>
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
                    { label: <>IL withheld, annual</>, value: <>{formatUSD(result.stateWithholdingAnnual)}</> },
                    { label: <>IL liability, annual</>, value: <>{formatUSD(result.stateLiabilityAnnual)}</> },
                  ]}
              footnote={<>Annual federal tax liability (est.): {formatUSD(result.federalLiabilityAnnual)} · Federal withheld over the year (est.): {formatUSD(result.federalWithholdingAnnual)}{result.ssCapPaycheck ? ` · Social Security cap reached in paycheck #${result.ssCapPaycheck} — later paychecks are larger.` : " · Social Security cap not reached this year."}</>}
            />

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

<section className="mt-6 rounded-[14px] border border-[#e6eaf0] bg-[#e4e9fd] p-5 text-sm leading-6" aria-label="How Illinois tax works">
              <p className="font-bold text-[#0f1524]">Illinois: flat 4.95% — and why withholding and liability can differ</p>
              <p className="mt-1 text-[#4b5563]">
                Illinois charges a <strong className="text-[#0f1524]">flat 4.95%</strong> on net income — one rate, no brackets — after a <strong className="text-[#0f1524]">$2,925 exemption</strong> for 2026 for each person you claim ($1,000 more if you are 65 or older or legally blind). Illinois has no standard deduction. Your employer withholds under the IDOR Booklet IL-700-T automated payroll method, so the withheld figure above is <strong className="text-[#0f1524]">{formatUSD(result.stateWithholdingAnnual)}</strong> a year while the annual liability is <strong className="text-[#0f1524]">{formatUSD(result.stateLiabilityAnnual)}</strong> — the difference settles when you file. Above $250,000 federal AGI ($500,000 joint) the $2,925 exemption disappears entirely on your Illinois return — a return rule, not a withholding rule, so it is not applied inside withholding here. There is no local income tax anywhere in Illinois, including Chicago.
              </p>
            </section>

            <div className="mt-6 border-t border-[#e6eaf0] pt-5">
              <ExportPanel
                bare
                hideLines
                title="Illinois Paycheck Calculator — Your take-home pay estimate"
                filename="ceruv-illinois-paycheck-2026-take-home"
                url="https://ceruv.com/calculators/illinois-paycheck"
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
                  { label: "Illinois income tax withheld (4.95%, IL-700-T) per paycheck", value: formatUSD(result.stateWithholdingPerPeriod) },
                  { label: "Illinois income tax withheld (4.95%, IL-700-T) per year", value: formatUSD(result.stateWithholdingAnnual) },
                  { label: "Illinois income tax liability (4.95% flat) per year — separate from withholding", value: formatUSD(result.stateLiabilityAnnual) },
                ]}
              />
            </div>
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
            "Illinois withholding uses the IDOR Booklet IL-700-T automated payroll method at a flat 4.95%, after $2,925 per Line 1 exemption and $1,000 per Line 2 (age 65+ / blind) exemption, spread across pay periods.",
            "Illinois liability is 4.95% of (gross less exemptions); the $250,000 / $500,000 exemption cliff is a return rule and is not applied inside withholding.",
            "Hourly pay annualises the entered week over 52 weeks; real overtime varies week to week."
          ]}
          exclusions={[
            "Illinois local income tax (there is none anywhere in the state, including Chicago).",
            "The Illinois exemption cliff above $250,000 AGI ($500,000 joint) — return-level only, shown as a note.",
            "Bonuses and supplemental wages (see the bonus calculator).",
            "Age 65+ / blindness additions to the federal standard deduction.",
            "Illinois credits beyond the exemption (including the K-12 education expense credit)."
          ]}
          warnings={result.warnings}
        />
      )}

      <section className="mt-10 text-sm leading-7 text-[var(--muted)]">
        <h2 className="text-lg font-bold text-[var(--ink)]">How it works</h2>
        <p className="mt-2">Your gross pay is split by pay frequency. Federal withholding is figured with IRS Publication 15-T Worksheet 1A: your annual wages are adjusted for the W-4 items you entered, run through the 2026 Percentage Method tables, and divided back into paychecks. Social Security (6.2%) applies only to the first $184,500 of wages in 2026, so paychecks after the cap are larger; Medicare (1.45%) applies to all wages, plus 0.9% Additional Medicare on wages over $200,000. Illinois then takes its flat 4.95% on taxable wages after your $2,925-per-exemption allowance ($1,000 more per age 65+ or blind exemption), withheld under the IDOR IL-700-T method — the annual liability on your return uses the same 4.95% rate on the full year’s net income, so the two Illinois numbers can differ by a few dollars.</p>
        <h2 className="mt-8 text-lg font-bold text-[var(--ink)]">Worked example — $65,000, single, biweekly, 1 exemption</h2>
        <p className="mt-2">Gross $2,500.00 per paycheck. Federal withholding $216.15, Social Security $155.00, Medicare $36.25, Illinois $118.18 — take-home <strong className="text-[var(--ink)]">$1,974.42</strong> per paycheck, $51,334.92 a year (annual = per-paycheck × 26; the unrounded annual net is $51,334.79 — a $0.13 rounding difference, disclosed not hidden).</p>
      </section>

      <section className="mt-12" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-[#0f1524]">Frequently Asked Questions</h2>
        <FaqAccordion
          items={[
            { q: "How much will I take home in Illinois?", a: "Enter your salary (or hourly rate and hours), pay frequency and filing status above. A single filer on a $65,000 salary, paid biweekly with one Illinois allowance, takes home $1,974.42 per paycheck — $2,500.00 gross, less $216.15 federal withholding, $155.00 Social Security, $36.25 Medicare and $118.18 Illinois tax. Your number changes with your pay, filing status and allowances, so run your own figures rather than using someone else’s." },
            { q: "What is the Illinois state income tax rate?", a: "Illinois charges a flat 4.95% on net income — one rate, no brackets, the same whether you earn $30,000 or $300,000. It has been 4.95% since 1 July 2017. Before the rate applies, you subtract a $2,925 exemption allowance for 2026 for each person you claim ($1,000 more if you are 65 or older or legally blind). Illinois has no standard deduction. The calculator applies the rate the way your employer does, after your IL-W-4 allowances." },
            { q: "Does Chicago charge an extra income tax?", a: "No. Chicago has no city income tax, and no Illinois city or county does — the Illinois Constitution only allows a local income tax if the General Assembly authorises it, and it never has. A Chicago worker pays the same flat 4.95% Illinois tax as everyone else in the state. Chicago’s higher minimum wage ($17.05 an hour from 1 July 2026) is a different thing: it raises gross pay, it is not a tax." },
            { q: "Why do my paychecks get bigger later in the year?", a: "Social Security tax (6.2%) applies only to the first $184,500 of wages in 2026. Once your pay from one employer passes that amount, Social Security stops coming out and later paychecks are larger. On a $220,000 biweekly salary, that happens after paycheck #22. The calculator tells you which paycheck it is, so the jump does not come as a surprise. Medicare (1.45%) has no cap and keeps coming out all year." },
            { q: "Is the number Ceruv shows the same as my pay stub?", a: "Usually close, rarely identical. Your employer’s payroll system applies your exact W-4, your benefits and any pre-tax deductions; Ceruv estimates from the inputs you enter and the verified 2026 rules. Treat the result as a planning estimate, then compare it with your actual pay stub — if they differ by more than a few dollars, check your W-4 and pre-tax deductions first. Withholding is also not your final tax bill: your real bill is figured once a year, and the calculator shows both so a refund or a balance due does not come as a surprise." },
            { q: "What happens to my Illinois exemption if I earn over $250,000?", a: "The $2,925 exemption disappears entirely on your Illinois return above $250,000 federal AGI ($500,000 joint); it is a return rule, not a withholding rule, so the calculator does not remove it from withholding. A $1 raise over the cliff would cost $144.79 of exemption value plus 4.95% on the dollar." }
          ]}
        />
      </section>
    </CalculatorShell>
  );
}
