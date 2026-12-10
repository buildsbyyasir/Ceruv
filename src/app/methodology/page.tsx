import type { Metadata } from "next";
import Link from "next/link";
import { US_2026_DATASET_VERSION, US_2026_SOURCES, US_2026_VERIFIED_AT } from "@/lib/tax/us-2026";
import { CA_2026_DATASET_VERSION, CA_2026_SOURCES, CA_2026_VERIFIED_AT } from "@/lib/tax/ca-2026";
import { GB_2026_DATASET_VERSION, GB_2026_SOURCES, GB_2026_VERIFIED_AT } from "@/lib/tax/gb-2026";
import { IE_2026_DATASET_VERSION, IE_2026_SOURCES, IE_2026_VERIFIED_AT } from "@/lib/tax/ie-2026";
import { AU_2026_DATASET_VERSION, AU_2026_SOURCES, AU_2026_VERIFIED_AT } from "@/lib/tax/au-2026";
import { COUNTRY_REGISTRY } from "@/lib/tax/engine";

export const metadata: Metadata = {
  title: "Methodology, Sources & Limitations — Ceruv",
  description:
    "How Ceruv calculates take-home pay: the 2026 US federal tax rules, official IRS and DOL sources, what is included and excluded, and what is not yet implemented.",
};

export default function Methodology() {
  return (
    <>
      <header className="border-b border-[var(--line)] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
          <Link href="/" className="text-2xl font-black">ceruv<span className="text-[var(--clay)]">.</span></Link>
          <Link href="/" className="text-sm text-[var(--muted)] hover:text-[var(--ink)]">← Home</Link>
        </div>
      </header>
      <main className="mx-auto min-h-[70vh] max-w-5xl px-5 py-12">
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--clay)]">Ceruv standard</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight">Methodology, sources &amp; limitations</h1>
        <p className="mt-3 max-w-2xl text-lg leading-7 text-[var(--muted)]">
          Every number Ceruv shows comes from a versioned rule dataset with a named official source. If a rule is not verified, it is not used — the calculator says so instead of guessing.
        </p>

        <section className="mt-10 rounded-3xl border border-[var(--line)] bg-white p-6 md:p-8">
          <h2 className="text-xl font-bold">United States — tax year 2026</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Dataset <strong>{US_2026_DATASET_VERSION}</strong> · Rules verified <strong>{US_2026_VERIFIED_AT}</strong> against the official sources below.
            The engine keeps two separate calculations, because the IRS does: (a) annual income-tax liability — 2026 brackets plus the standard deduction;
            (b) per-paycheck withholding — IRS Publication 15-T Worksheet 1A (Percentage Method). They coincide only in clean cases.
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-6">
            {US_2026_SOURCES.map((s) => (
              <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="text-[var(--green-deep)] underline underline-offset-2">{s.label} ↗</a></li>
            ))}
          </ul>
          <h3 className="mt-6 font-bold">Key figures (2026)</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li>Federal brackets 10% / 12% / 22% / 24% / 32% / 35% / 37% (Rev. Proc. 2025-32).</li>
            <li>Standard deduction: single $16,100 · married filing jointly $32,200 · head of household $24,150.</li>
            <li>Social Security 6.2% on the first $184,500 of wages (max $11,439); Medicare 1.45% on all wages; Additional Medicare 0.9% withheld on wages over $200,000.</li>
            <li>FLSA overtime: 1.5× the regular rate over 40 hours in a workweek, nonexempt employees only (DOL Fact Sheet #23).</li>
            <li>Qualified overtime deduction (2025–2028): a deduction claimed on the annual return (Schedule 1-A), cap $12,500 / $25,000 joint, phase-out over MAGI $150,000 / $300,000 joint. It is NOT an exclusion from income and does NOT reduce withholding or FICA. Default: withhold on full wages; show the saving at filing.</li>
            <li>Bonus / supplemental wages (Pub. 15 §7): flat 22% withholding, 37% on supplemental wages over $1M in the calendar year; aggregate method also implemented.</li>
          </ul>
          <h3 className="mt-6 font-bold">Known limitations — read before relying on a result</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li>State income tax is implemented only as $0 for the nine no-income-tax states (AK, FL, NV, NH, SD, TN, TX, WA, WY). Every other state is labelled “not yet implemented” and excluded from the result — never estimated from another state&apos;s table.</li>
            <li>W-4 Step 2 (two jobs / spouse works): Pub. 15-T requires separate Step-2-Checkbox tables, which are not in this dataset. The engine uses the standard tables with the line-1g amount set to $0 and flags the result as an approximation.</li>
            <li>The overtime-deduction phase-out rate ($100 per $1,000 of MAGI over the threshold) is documented from IRC §225(b)(2) as quoted in secondary sources; IRS FS-2026-13 states only the thresholds. Re-verify against the final Schedule 1-A instructions before relying on it.</li>
            <li>Per-paycheck amounts are rounded to the cent, so paychecks can differ from annual totals by a few cents (documented $0.18 drift over 26 paychecks in the $60,000 test case).</li>
            <li>Results are estimates, not tax advice. Your employer&apos;s payroll system, benefits, state/local tax and W-4 can change the result.</li>
          </ul>
        </section>

        <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 md:p-8">
          <h2 className="text-xl font-bold">Canada — tax year 2026</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Dataset <strong>{CA_2026_DATASET_VERSION}</strong> · Rules verified <strong>{CA_2026_VERIFIED_AT}</strong> against the official sources below.
            The engine keeps two separate calculations, because the CRA does: (a) annual income-tax liability — progressive brackets on taxable income, minus non-refundable credits at the lowest rate;
            (b) per-paycheque withholding — CRA T4127 Option 1 (R × A − K, credits at 14%). They coincide only in clean cases — at $120,000 in Ontario the withholding is $0.47 above the liability, because the published K constants are rounded to whole dollars.
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-6">
            {CA_2026_SOURCES.map((s) => (
              <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="text-[var(--green-deep)] underline underline-offset-2">{s.label} ↗</a></li>
            ))}
          </ul>
          <h3 className="mt-6 font-bold">Key figures (2026)</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li>Federal brackets 14% / 20.5% / 26% / 29% / 33% (the lowest rate fell from 15% in 2024 to 14% for 2026).</li>
            <li>Basic personal amount $16,452 (TD1 claim code 1); Canada employment amount $1,501.</li>
            <li>CPP 5.95% on pensionable earnings to $74,600 (maximum $4,230.45); CPP2 4% on earnings $74,600–$85,000 (maximum $416); EI 1.63% on insurable earnings to $68,900 (maximum $1,123.07). Rates are for outside Quebec.</li>
            <li>Ontario: brackets 5.05%–13.16%, basic personal amount $12,989, surtax (20% over $5,818 of basic tax, plus 36% over $7,446), Ontario Health Premium to $900, tax reduction $300 basic amount.</li>
            <li>Ontario overtime: 1.5× over 44 hours a week (ESA Part VIII); the federal threshold is 40 hours a week. Overtime pay is ordinary employment income in Canada — there is no Canadian equivalent of the US &ldquo;no tax on overtime&rdquo; deduction.</li>
          </ul>
          <h3 className="mt-6 font-bold">Known limitations — read before relying on a result</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li><strong>Quebec is not supported.</strong> Quebec uses QPP (6.30%), QPIP and Revenu Québec rates — a separate module. The calculator refuses Quebec rather than showing a rest-of-Canada estimate.</li>
            <li><strong>Ontario is the only province implemented.</strong> Other provinces return a federal-only estimate with a warning; their surtaxes, health premiums and tax reductions are not verified yet.</li>
            <li>The basic personal amount phase-out between net income $181,440 and $258,482 is a straight-line interpolation between the verified maximum ($16,452) and minimum ($14,829). The exact CRA phase-out formula was not verified on a CRA page — results in that range carry a warning and should be cross-checked against CRA&apos;s Payroll Deductions Online Calculator (PDOC).</li>
            <li>Displayed breakdown components are rounded to the cent; the Ontario total is rounded once from the unrounded sum, so the components can differ from the total by $0.01.</li>
            <li>Per-paycheque amounts are rounded to the cent, so paychecks can differ from annual totals by a few cents. Results are estimates, not tax advice.</li>
          </ul>
        </section>

        <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 md:p-8">
          <h2 className="text-xl font-bold">United Kingdom — tax year 2026/27 (6 April 2026 – 5 April 2027)</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Dataset <strong>{GB_2026_DATASET_VERSION}</strong> · Rules verified <strong>{GB_2026_VERIFIED_AT}</strong> against the official sources below.
            The engine keeps two separate calculations, because HMRC does: (a) Income Tax — CUMULATIVE across the tax year, through the rUK or Scottish bands;
            (b) National Insurance — PER PAY PERIOD, non-cumulative, Class 1 Category A on that period&apos;s pay only. They are not the same method, and the
            per-period NI figure can differ from the annual-threshold figure by a few pounds.
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-6">
            {GB_2026_SOURCES.map((s) => (
              <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="text-[var(--green-deep)] underline underline-offset-2">{s.label} ↗</a></li>
            ))}
          </ul>
          <h3 className="mt-6 font-bold">Key figures (2026/27)</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li>Personal Allowance £12,570, tapered by £1 for every £2 of income over £100,000, down to £0 at £125,140. Standard tax code 1257L (S1257L in Scotland).</li>
            <li>England, Wales and Northern Ireland: 20% to £37,700 of taxable income (£50,270 total), 40% to £125,140, 45% above. Scotland: 19% / 20% / 21% / 42% / 45% / 48% (starter to £3,967, basic to £16,956, intermediate to £31,092, higher to £62,430, advanced to £125,140, top above).</li>
            <li>National Insurance, Class 1 Category A: 8% above the Primary Threshold (£242/week, £1,048/month, £12,570/year) up to the Upper Earnings Limit (£967/week, £4,189/month, £50,270/year), 2% above. Fortnightly thresholds are 2× weekly (£484 / £1,934); 4-weekly are 4× weekly (£968 / £3,868).</li>
            <li>Student loan (thresholds read directly on GOV.UK 2026-12-10): Plan 1 £26,900 · Plan 2 £29,385 · Plan 4 £33,795 · Plan 5 £25,000 at 9% above the threshold; Postgraduate Loan £21,000 at 6%, charged on top of any plan.</li>
            <li>Workplace pension is an optional input only, never a default: % of qualifying earnings (£6,240–£50,270). Salary sacrifice reduces taxable pay and NI-able pay; net-pay arrangement reduces taxable pay only; relief at source comes out of net pay (employee pays 80%, the scheme adds basic-rate relief).</li>
            <li>Overtime is contractual in the UK — there is no statutory 1.5×. The overtime helper takes the multiplier from the contract; overtime pay is ordinary pay for tax and NI.</li>
          </ul>
          <h3 className="mt-6 font-bold">Known limitations — read before relying on a result</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li><strong>Income Tax is cumulative, NI is per period.</strong> For £45,000 paid monthly the per-period NI is £2,593.92 a year; 8% of annual pay above £12,570 would give £2,594.40. The £0.48 is the method difference, not an error — the engine follows the payslip (per-period) method.</li>
            <li>Student loan is computed annually here and divided by the pay periods; on a real payslip HMRC works it out per pay period against the period threshold and rounds down to whole pounds, so a payslip can differ by a few pounds.</li>
            <li>Only NI Category A is modelled. Other category letters (B, J, M, H, V, C …) and directors&apos; NI (calculated annually) are not supported.</li>
            <li>Relief-at-source pension figures use basic-rate relief only. Higher-rate taxpayers claim the extra relief through Self Assessment, which is not modelled.</li>
            <li><strong>Ireland is a separate adapter.</strong> Nothing in the UK engine applies to Ireland (different tax year, tax credits instead of an allowance, USC and PRSI instead of NI) — see the Ireland section below.</li>
            <li>Results are estimates, not tax advice. Your employer&apos;s payroll system, benefits, tax code and pension arrangement can change the result.</li>
          </ul>
        </section>

        <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 md:p-8">
          <h2 className="text-xl font-bold">Ireland — calendar year 2026</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Dataset <strong>{IE_2026_DATASET_VERSION}</strong> · Rules verified <strong>{IE_2026_VERIFIED_AT}</strong> against the official sources below.
            Ireland has no tax-free allowance. Three deductions are calculated independently: (1) Income Tax — charged from the first euro (20% to the standard rate cut-off point, 40% above), then tax credits are subtracted from the tax bill;
            (2) USC — charged on gross pay, no credits; (3) PRSI — assessed per pay period, with a mid-year rate step (4.2% Jan–Sep, 4.35% Oct–Dec).
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-6">
            {IE_2026_SOURCES.map((s) => (
              <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="text-[var(--green-deep)] underline underline-offset-2">{s.label} ↗</a></li>
            ))}
          </ul>
          <h3 className="mt-6 font-bold">Key figures (2026)</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li>Standard rate cut-off point (SRCOP): single €44,000 · single parent €48,000 · married, one income €53,000 · married, two incomes €53,000 plus up to €35,000 from the lower earner. Tax credits: Personal €2,000 single / €4,000 married; Employee (PAYE) €2,000 per earner (capped at 20% of PAYE income under €10,000). Credits reduce the tax bill only — never below €0, never USC or PRSI.</li>
            <li>USC: 0.5% on the first €12,012, 2% to €28,700, 3% to €70,044, 8% above. Total income of €13,000 or less pays no USC at all; just above €13,000, USC is charged on all income from the first euro.</li>
            <li>PRSI, Class A: no employee PRSI at or below €352/week (€1,525/month); above that, 4.2% Jan–Sep 2026 and 4.35% Oct–Dec 2026 (blended 4.2375% for a full year at even pay). Employer PRSI is 9.0% / 11.25% Jan–Sep and 9.15% / 11.40% Oct–Dec, split at €552/week — an employer cost, never deducted from take-home pay.</li>
            <li>MyFutureFund (auto-enrolment from 1 January 2026, ages 23–60, earning over €20,000 a year): employee 1.5% of gross pay, deducted from NET pay with no income-tax relief; employer 1.5% and State top-up 0.5%, capped at €80,000 earnings. Optional toggle, off by default.</li>
            <li>Overtime is contractual in Ireland — there is no statutory premium. The Sunday premium (Organisation of Working Time Act 1997, s.14) has no statutory percentage; it is a user input. Overtime pay is ordinary pay for Income Tax, USC and PRSI. The maximum average working week is 48 hours over 4 months, and there is no opt-out (unlike the UK).</li>
          </ul>
          <h3 className="mt-6 font-bold">Known limitations — read before relying on a result</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li><strong>USC reduced rates (medical-card holders and people aged 70+) are not modelled.</strong> Standard USC rates are applied to everyone.</li>
            <li><strong>The PRSI tapered credit (up to €12/week for weekly earnings €352.01–€424, and the fortnightly/monthly equivalents) is not applied</strong> — its full formula was not verified. Results in that band overstate PRSI by up to €12/week and carry a warning.</li>
            <li>The Single Person Child Carer Credit (€1,900), Home Carer Tax Credit, Rent Tax Credit and other credits are not included — only the Personal and Employee Tax Credits are. A single parent&apos;s result uses the higher €48,000 SRCOP but not the €1,900 credit.</li>
            <li>Normal pension contributions (tax relief at the marginal rate, age-related % limits, €115,000 earnings cap) are not modelled — MyFutureFund is the only pension in this version, and it works the opposite way (from net pay, no relief).</li>
            <li>MyFutureFund: the employee share is charged on full gross pay in this version. The NAERSA summary used caps employer and State contributions at €80,000 earnings but does not state an employee cap — results over €80,000 carry a warning to confirm the point.</li>
            <li>Emergency tax (40% with no credits for a new employee not registered with Revenue) is not modelled as a normal result — it is a registration issue, and the calculator flags it as a common payslip discrepancy.</li>
            <li>Results are estimates, not tax advice. Your employer&apos;s payroll system, benefits and tax credits can change the result.</li>
          </ul>
        </section>

        <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 md:p-8">
          <h2 className="text-xl font-bold">Australia — financial year 2025–26 (1 July 2025 – 30 June 2026)</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Dataset <strong>{AU_2026_DATASET_VERSION}</strong> · Rules verified <strong>{AU_2026_VERIFIED_AT}</strong> against the official sources below.
            Australia is an ANNUAL-LIABILITY system: the ATO works out tax on the year&apos;s taxable income, and employers withhold per pay period using the PAYG withholding schedules.
            This engine computes the annual liability and divides it by the pay periods. Per-pay figures are annual-liability estimates, NOT payslip PAYG withholding — the calculator says so on every result.
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-6">
            {AU_2026_SOURCES.map((s) => (
              <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="text-[var(--green-deep)] underline underline-offset-2">{s.label} ↗</a></li>
            ))}
          </ul>
          <h3 className="mt-6 font-bold">Key figures (2025–26)</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li>Resident income tax: nil to $18,200, 16% to $45,000, 30% to $135,000, 37% to $190,000, 45% above. Foreign residents: 30% from the first dollar — no tax-free threshold, no Low Income Tax Offset, no Medicare levy.</li>
            <li>Low Income Tax Offset (residents only, automatic, non-refundable): $700 up to $37,500, tapering to $325 at $45,000 and $0 at $66,667.</li>
            <li>Medicare levy: 2% of taxable income, with a shade-in for low incomes — single: no levy up to $28,011, full 2% above $35,013; between the two, the smaller of 2% of income and 10% of income above the lower threshold. Family thresholds rise per dependent child ($47,238 + $4,338/child lower, $59,047 + $5,423/child upper).</li>
            <li>HELP / HECS: the NEW marginal system from 2025–26 — nothing up to $67,000 of repayment income, then 15% of the income above $67,000, 17% above $125,000 (plus $8,700), 10% of total income above $179,285. The pre-2025–26 whole-income system (threshold $54,435) is not used.</li>
            <li>Superannuation Guarantee: 12% of ordinary time earnings from 1 July 2025, maximum base $62,500 per quarter ($250,000 a year) — employer-paid, shown for information only, never deducted from take-home pay.</li>
            <li>Overtime is award-based — there is no single statutory overtime rate. The dominant award pattern is 150% for the first 2 hours Monday–Saturday and 200% after that, Sunday 200%; every rate and hour band is a user input. Overtime is ordinary income for tax, Medicare and HELP; SG is generally not paid on it.</li>
          </ul>
          <h3 className="mt-6 font-bold">Known limitations — read before relying on a result</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li><strong>PAYG withholding is not implemented.</strong> Per-pay figures are the annual liability divided by the pay periods. Your employer withholds using the ATO PAYG tax tables each payday; the annual return reconciles the difference. Cross-check against your payslip or the ATO&apos;s Tax Withheld Calculator.</li>
            <li><strong>Medicare levy thresholds are disputed.</strong> A secondary source (WealthWorks, citing the Treasury Laws Amendment (Delivering an Efficient and Trusted Tax System) Act 2026) claims the 2025–26 single thresholds rose to $29,033 / $49,383, but the ATO page read on 2026-12-10 still shows $28,011 / $35,013. This engine uses the ATO figures — re-check the ATO before relying on a result near the thresholds.</li>
            <li><strong>Medicare Levy Surcharge (1%–1.5% without appropriate private hospital cover) is not included.</strong> Anyone without cover at the relevant income pays extra — the calculator says it is not included rather than charging 0% silently.</li>
            <li>The Seniors and Pensioners Tax Offset (income-tax offset) is not modelled — only the SAPTO Medicare thresholds are applied, so a retiree&apos;s income tax will be overstated.</li>
            <li>Working-holiday makers have a separate schedule (15% on the first $45,000) and are not supported — the calculator refuses them rather than applying resident or foreign-resident rates.</li>
            <li><strong>There is no 2026–27 mode yet.</strong> The 2026–27 income-tax rates (15% band) and HELP thresholds are verified and recorded in the dataset, but the ATO had not published the 2026–27 Medicare low-income thresholds at verification time, so the calculator offers financial year 2025–26 only.</li>
            <li>Salary-sacrifice concessional caps ($30,000 a year), Division 293 tax and reportable fringe benefits are not checked. Australia has no state income tax on wages; state payroll tax is an employer tax, never deducted from take-home pay.</li>
            <li>Results are estimates, not tax advice. Your employer&apos;s payroll system, deductions, private health cover and PAYG withholding can change the result.</li>
          </ul>
        </section>

        <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 md:p-8">
          <h2 className="text-xl font-bold">Country coverage</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">One shared engine contract, one adapter per country. A country is only listed as implemented when its rules are verified, its engine is built, and its tests pass against official worked examples.</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead><tr className="border-b border-[var(--line)] text-xs uppercase tracking-wider text-[var(--muted)]">
                <th scope="col" className="py-3 pr-4 font-semibold">Country</th>
                <th scope="col" className="py-3 pr-4 font-semibold">Currency</th>
                <th scope="col" className="py-3 pr-4 font-semibold">Tax year</th>
                <th scope="col" className="py-3 font-semibold">Status</th>
              </tr></thead>
              <tbody>
                {COUNTRY_REGISTRY.map((c) => (
                  <tr key={c.code} className="border-b border-[var(--line)] last:border-0">
                    <td className="py-3 pr-4 font-semibold">{c.name} ({c.code})</td>
                    <td className="py-3 pr-4">{c.currency}</td>
                    <td className="py-3 pr-4">{c.taxYearLabel}</td>
                    <td className="py-3">{c.status === "implemented" ? "Implemented — tested" : "Research complete — engine pending"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm leading-6 text-[var(--muted)]">Research files for the 10 pending countries are in the project&apos;s research folder (official sources, verified 2026-12-10). Canada is implemented as federal + Ontario only — Quebec is unsupported and other provinces are pending. The United Kingdom is implemented for 2026/27, Ireland for calendar 2026 and Australia for financial year 2025–26, as separate adapters. No country&apos;s rules are ever applied to another country.</p>
        </section>

        <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 md:p-8">
          <h2 className="text-xl font-bold">Changelog</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            <li><strong>2026-12-10 — us-2026.1:</strong> first US federal engine. Pub. 15-T withholding, 2026 brackets, standard deductions, FICA to the $184,500 wage base, Additional Medicare, FLSA overtime, qualified-overtime deduction (annual-return only), bonus flat/aggregate withholding. Tested against four IRS worked examples (see tests/us-2026.test.ts).</li>
            <li><strong>2026-12-10 — ca-2026.1:</strong> first Canada engine. CRA T4127 withholding (R × A − K, credits at 14%), 2026 federal brackets (lowest rate 14%), BPA $16,452, CPP/CPP2/EI to their 2026 caps, Ontario brackets + surtax + health premium + tax reduction, Ontario overtime 1.5× over 44 hours. Tested against two CRA worked examples (see tests/ca-2026.test.ts). Quebec unsupported; other provinces pending; BPA phase-out interpolation flagged approximate.</li>
            <li><strong>2026-12-10 — gb-2026.1:</strong> first UK engine. PAYE 2026/27: cumulative Income Tax through the rUK (20% / 40% / 45%) and Scottish (19% / 20% / 21% / 42% / 45% / 48%) bands, Personal Allowance £12,570 with the £100,000 taper, Class 1 NI per pay period (8% / 2%, PT £1,048/month, UEL £4,189/month), student loan thresholds verified directly on GOV.UK (Plan 1 £26,900 · Plan 2 £29,385 · Plan 4 £33,795 · Plan 5 £25,000 · Postgraduate £21,000), optional workplace pension (% of qualifying earnings, three arrangements), contractual overtime (no statutory 1.5×). Tested against two GOV.UK worked examples (see tests/gb-2026.test.ts).</li>
            <li><strong>2026-12-10 — ie-2026.1:</strong> first Ireland engine. PAYE calendar 2026: Income Tax 20% to the SRCOP (single €44,000 · single parent €48,000 · married one income €53,000 · two incomes €53,000 + up to €35,000) and 40% above, less Personal and Employee Tax Credits; USC 0.5% / 2% / 3% / 8% with the €13,000 exemption; PRSI Class A per pay period with the mid-year step (4.2% Jan–Sep, 4.35% Oct–Dec, blended 4.2375%), €352/week nil threshold; optional MyFutureFund (employee 1.5% from net pay, no tax relief); contractual overtime and Sunday premium as user inputs. Tested against two Revenue worked examples (see tests/ie-2026.test.ts). USC reduced rates and the PRSI tapered credit are not modelled — see the Ireland limitations above.</li>
            <li><strong>2026-12-10 — au-2026.1:</strong> first Australia engine. Annual liability for financial year 2025–26: resident rates nil to $18,200, 16% / 30% / 37% / 45%; foreign residents 30% from the first dollar; LITO $700 tapering to $0 at $66,667; Medicare levy 2% with shade-in (single $28,011 / $35,013); HELP/HECS on the NEW marginal system (nil to $67,000, then 15% of income above it); Super Guarantee 12% display-only. Per-pay figures are annual-liability estimates, not PAYG withholding. Tested against two ATO worked examples (see tests/au-2026.test.ts). Medicare Levy Surcharge, SAPTO income-tax offset, working-holiday rates and a 2026–27 mode are not modelled — see the Australia limitations above.</li>
          </ul>
        </section>
      </main>
      <footer className="border-t border-[var(--line)] bg-white px-5 py-8 text-center text-xs text-[var(--muted)]">© {new Date().getFullYear()} Ceruv · Estimates only — not tax or legal advice.</footer>
    </>
  );
}
