/**
 * Ireland 2026 PAYE tax-engine tests.
 * Fixtures are the worked reference examples in
 * ~/workspace/ceruv/research/countries/gb-ie.md §2.9, verified against
 * Revenue (tax rates, bands and reliefs; USC), the Department of
 * Social Protection (PRSI Class A, SW14 Jan 2026) and gov.ie / NAERSA
 * (MyFutureFund contributions) — read 2026-12-10. Cross-check any
 * Ceruv result against a payslip or Revenue's myAccount.
 *
 * Method conventions (see src/lib/tax/ie-2026.ts header):
 *  - Income Tax and USC are CUMULATIVE (annual figures, divided by
 *    the pay periods). There is no tax-free allowance: tax is charged
 *    from the first euro, then tax credits are subtracted from the
 *    tax bill (floor €0).
 *  - PRSI is PER PAY PERIOD, with a MID-YEAR RATE STEP: 4.2% Jan–Sep,
 *    4.35% Oct–Dec. For a full year at even pay the blended rate is
 *    4.2375%. The per-period PRSI shown is the annual average; a
 *    real payslip charges 4.2% in Jan–Sep and 4.35% in Oct–Dec.
 *  - The PRSI tapered credit (up to €12/week in the €352.01–€424
 *    band) is NOT applied — its full formula was not verified — and
 *    results in that band carry a warning.
 *  - Per-period figures are rounded to the cent.
 */
import { describe, expect, it } from "vitest";
import {
  employeeCreditForEarner,
  employerPrsiAnnual,
  IE_2026_DATASET_VERSION,
  IE_PRSI_BLENDED_RATE,
  incomeTaxAnnualIE,
  myFutureFundAnnual,
  overtimePayIE,
  prsiAnnual,
  srcopAndCredits,
  uscAnnual,
} from "../src/lib/tax/ie-2026";
import { calculatePaycheck } from "../src/lib/tax/engine";
import type { Frequency } from "../src/lib/money";

const close = (a: number, b: number, tol = 0.02) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);

const ieInput = (annualGross: number, circumstance: "single" | "single-parent" | "married-one" | "married-two" = "single", frequency: Frequency = "monthly", extra: Record<string, unknown> = {}) => ({
  countryCode: "IE" as const,
  taxYear: 2026,
  filingStatus: "single" as const, // Ireland has no filing status; the IE adapter ignores this.
  annualGross,
  frequency,
  ieCircumstance: circumstance,
  ...extra,
});

describe("SRCOP and tax credits (Revenue — tax rates, bands and reliefs)", () => {
  it("single SRCOP €44,000, credits €4,000; single parent SRCOP €48,000; married one SRCOP €53,000, credits €6,000", () => {
    expect(srcopAndCredits({ circumstance: "single", primaryGrossAnnual: 50000 })).toEqual({
      srcop: 44000, srcopIncrease: 0, personalCredit: 2000, employeeCredit: 2000, totalCredits: 4000,
    });
    expect(srcopAndCredits({ circumstance: "single-parent", primaryGrossAnnual: 50000 }).srcop).toBe(48000);
    expect(srcopAndCredits({ circumstance: "married-one", primaryGrossAnnual: 60000 })).toEqual({
      srcop: 53000, srcopIncrease: 0, personalCredit: 4000, employeeCredit: 2000, totalCredits: 6000,
    });
  });
  it("two incomes: SRCOP increase is the lower of €35,000 or the lower earner's income; each earner gets an Employee Tax Credit", () => {
    const r = srcopAndCredits({ circumstance: "married-two", primaryGrossAnnual: 60000, lowerEarnerAnnual: 30000 });
    expect(r.srcop).toBe(83000);
    expect(r.srcopIncrease).toBe(30000);
    expect(r.totalCredits).toBe(8000); // €4,000 personal + €2,000 + €2,000 employee
    const capped = srcopAndCredits({ circumstance: "married-two", primaryGrossAnnual: 60000, lowerEarnerAnnual: 40000 });
    expect(capped.srcopIncrease).toBe(35000);
    expect(capped.srcop).toBe(88000);
  });
  it("Employee Tax Credit is capped at 20% of PAYE income under €10,000", () => {
    expect(employeeCreditForEarner(8000)).toBe(1600);
    expect(employeeCreditForEarner(9999)).toBe(1999.8);
    expect(employeeCreditForEarner(10000)).toBe(2000);
    expect(employeeCreditForEarner(50000)).toBe(2000);
  });
  it("tax at the SRCOP boundary: €44,000 single pays €4,800 (20% x €44,000 − €4,000 credits)", () => {
    expect(incomeTaxAnnualIE({ grossAnnual: 44000, circumstance: "single" }).tax).toBe(4800);
    expect(incomeTaxAnnualIE({ grossAnnual: 44001, circumstance: "single" }).tax).toBe(4800.4);
  });
  it("credits never take tax below zero: €8,000 single pays €0 tax (gross tax €1,600 − €3,600 credits)", () => {
    expect(incomeTaxAnnualIE({ grossAnnual: 8000, circumstance: "single" }).tax).toBe(0);
  });
});

describe("Ex. IE-1 — Single €50,000, Class A (research §2.9)", () => {
  it("tax €7,200; USC €1,032.82; PRSI €2,118.75; take-home €39,648.43/yr, €3,304.04/mo, €762.47/wk", () => {
    const r = calculatePaycheck(ieInput(50000, "single", "monthly"));
    expect(r.datasetVersion).toBe(IE_2026_DATASET_VERSION);
    expect(r.currency).toBe("EUR");
    expect(r.jurisdiction).toBe("IE");
    const tax = r.lines.find((l) => l.label.startsWith("Income Tax"));
    const usc = r.lines.find((l) => l.label.startsWith("Universal Social Charge"));
    const prsi = r.lines.find((l) => l.label.startsWith("PRSI"));
    expect(tax?.amountAnnual).toBe(7200);
    expect(usc?.amountAnnual).toBe(1032.82);
    expect(prsi?.amountAnnual).toBe(2118.75);
    expect(r.netAnnual).toBe(39648.43);
    expect(r.netPerPeriod).toBe(3304.04);
    expect(r.grossPerPeriod).toBe(4166.67);
    const weekly = calculatePaycheck(ieInput(50000, "single", "weekly"));
    expect(weekly.netPerPeriod).toBe(762.47);
    // Effective deduction rate 20.7% (tax + USC + PRSI over gross).
    close(r.effectiveRate, 0.207, 0.01);
  });
});

describe("Ex. IE-2 — Married, one income, €60,000 (research §2.9)", () => {
  it("tax €7,400; USC €1,332.82; PRSI €2,542.50; take-home €48,724.68/yr, €4,060.39/mo; marginal 47.35%", () => {
    const r = calculatePaycheck(ieInput(60000, "married-one", "monthly"));
    const tax = r.lines.find((l) => l.label.startsWith("Income Tax"));
    const usc = r.lines.find((l) => l.label.startsWith("Universal Social Charge"));
    const prsi = r.lines.find((l) => l.label.startsWith("PRSI"));
    expect(tax?.amountAnnual).toBe(7400);
    expect(usc?.amountAnnual).toBe(1332.82);
    expect(prsi?.amountAnnual).toBe(2542.5);
    expect(r.netAnnual).toBe(48724.68);
    expect(r.netPerPeriod).toBe(4060.39);
    // Marginal on the next €1: 40% tax + 3% USC + 4.35% PRSI (Oct–Dec rate).
    expect(r.marginalRate).toBe(0.4735);
  });
  it("the same €60,000 as a single person pays more tax (€11,200) — the married SRCOP and credits matter", () => {
    const single = calculatePaycheck(ieInput(60000, "single", "monthly"));
    const tax = single.lines.find((l) => l.label.startsWith("Income Tax"));
    expect(tax?.amountAnnual).toBe(11200); // 20% x €44,000 + 40% x €16,000 − €4,000
    expect(single.netAnnual).toBe(44924.68);
  });
});

describe("USC — exemption cliff and bands (Revenue)", () => {
  it("€13,000 or less pays no USC at all; €13,001 is charged on ALL income from the first euro", () => {
    expect(uscAnnual(13000)).toEqual({ usc: 0, exempt: true, marginal: 0 });
    expect(uscAnnual(12000).usc).toBe(0);
    expect(uscAnnual(13001).usc).toBe(79.84); // 0.5% x €12,012 + 2% x €989
    expect(uscAnnual(13001).exempt).toBe(false);
  });
  it("band boundaries: €28,700 → €393.82; €70,044 → €1,634.14; €100,000 → €4,030.62", () => {
    expect(uscAnnual(28700).usc).toBe(393.82);
    expect(uscAnnual(70044).usc).toBe(1634.14);
    // €60.06 + €333.76 + 3% x €41,344 (€1,240.32) + 8% x €29,956 (€2,396.48).
    expect(uscAnnual(100000).usc).toBe(4030.62);
    expect(uscAnnual(100000).marginal).toBe(0.08);
  });
  it("adapter shows no USC line amount at €12,000 and a USC-exempt note", () => {
    const r = calculatePaycheck(ieInput(12000, "single", "monthly"));
    const usc = r.lines.find((l) => l.label.startsWith("Universal Social Charge"));
    expect(usc?.amountAnnual).toBe(0);
    expect(usc?.note).toContain("exempt in full");
  });
});

describe("PRSI — split-year rate, weekly threshold, tapered-credit band (DSP SW14)", () => {
  it("blended rate is (39 x 4.2% + 13 x 4.35%) / 52 = 4.2375%; charging 4.35% all year overstates €50,000 by €56.25", () => {
    expect(IE_PRSI_BLENDED_RATE).toBeCloseTo(0.042375, 6);
    expect(prsiAnnual({ grossAnnual: 50000, frequency: "monthly" }).prsi).toBe(2118.75);
    expect(50000 * 0.0435 - 2118.75).toBeCloseTo(56.25, 2);
  });
  it("per-period split on €50,000 monthly: €175.00 Jan–Sep, €181.25 Oct–Dec", () => {
    const p = prsiAnnual({ grossAnnual: 50000, frequency: "monthly" });
    expect(p.perPeriodJanSep).toBe(175);
    expect(p.perPeriodOctDec).toBe(181.25);
    expect(p.perPeriodAverage).toBe(176.56); // €2,118.75 / 12, rounded
  });
  it("no PRSI at or below the threshold: €18,000/yr pays €0 (weekly €346.15 ≤ €352; monthly €1,500 ≤ €1,525)", () => {
    expect(prsiAnnual({ grossAnnual: 18000, frequency: "weekly" }).prsi).toBe(0);
    expect(prsiAnnual({ grossAnnual: 18000, frequency: "weekly" }).belowThreshold).toBe(true);
    expect(prsiAnnual({ grossAnnual: 18000, frequency: "monthly" }).prsi).toBe(0);
    const r = calculatePaycheck(ieInput(18000, "single", "monthly"));
    const prsi = r.lines.find((l) => l.label.startsWith("PRSI"));
    expect(prsi?.amountAnnual).toBe(0);
    expect(prsi?.note).toContain("at or below");
  });
  it("tapered-credit band: €19,000/yr weekly (€365.38) is in the band — PRSI charged, credit NOT applied, warning raised", () => {
    const p = prsiAnnual({ grossAnnual: 19000, frequency: "weekly" });
    expect(p.inTaperBand).toBe(true);
    expect(p.prsi).toBe(805.13); // 4.2375% x €19,000, no credit applied
    const r = calculatePaycheck(ieInput(19000, "single", "weekly"));
    expect(r.prsiTaperBand).toBe(true);
    expect(r.warnings.some((w) => w.includes("tapered") && w.includes("€12/week"))).toBe(true);
  });
  it("above the taper band there is no warning: €50,000 weekly is not in the band", () => {
    expect(prsiAnnual({ grossAnnual: 50000, frequency: "weekly" }).inTaperBand).toBe(false);
    const r = calculatePaycheck(ieInput(50000, "single", "weekly"));
    expect(r.prsiTaperBand).toBe(false);
    expect(r.warnings.some((w) => w.includes("tapered"))).toBe(false);
  });
  it("semimonthly is not an Irish pay frequency", () => {
    expect(() => calculatePaycheck(ieInput(50000, "single", "semimonthly"))).toThrow(/not an Irish pay frequency/);
    expect(() => prsiAnnual({ grossAnnual: 50000, frequency: "semimonthly" })).toThrow();
  });
});

describe("Employer PRSI — a cost on top of pay, never deducted (DSP Class A)", () => {
  it("€50,000 monthly (weekly equiv. €961.54 > €552): blended high rate 11.2875% → €5,643.75/yr", () => {
    expect(employerPrsiAnnual({ grossAnnual: 50000, frequency: "monthly" })).toBe(5643.75);
  });
  it("€20,000 monthly (weekly equiv. €384.62 ≤ €552): blended low rate 9.0375% → €1,807.50/yr", () => {
    expect(employerPrsiAnnual({ grossAnnual: 20000, frequency: "monthly" })).toBe(1807.5);
  });
  it("adapter shows employer PRSI as an info line and does not deduct it from take-home", () => {
    const r = calculatePaycheck(ieInput(50000, "single", "monthly"));
    const line = r.lines.find((l) => l.label.startsWith("Employer PRSI"));
    expect(line?.amountAnnual).toBe(5643.75);
    expect(line?.kind).toBe("info");
    expect(r.netAnnual).toBe(39648.43); // unchanged by the employer cost
  });
});

describe("MyFutureFund — employee 1.5% from NET pay, no tax relief (gov.ie / NAERSA)", () => {
  it("€50,000: employee €750, employer €750, State €250", () => {
    expect(myFutureFundAnnual(50000)).toEqual({ employee: 750, employer: 750, stateTopUp: 250 });
  });
  it("€100,000: employee €1,500 on full gross; employer capped at €80,000 → €1,200; State €400", () => {
    expect(myFutureFundAnnual(100000)).toEqual({ employee: 1500, employer: 1200, stateTopUp: 400 });
  });
  it("off by default: no MyFutureFund line; on: take-home falls by exactly the employee share (no tax relief)", () => {
    const off = calculatePaycheck(ieInput(50000, "single", "monthly"));
    expect(off.lines.some((l) => l.label.startsWith("MyFutureFund"))).toBe(false);
    expect(off.myFutureFundAnnual).toBe(0);
    const on = calculatePaycheck(ieInput(50000, "single", "monthly", { ieMyFutureFund: true }));
    expect(on.myFutureFundAnnual).toBe(750);
    expect(on.netAnnual).toBe(39648.43 - 750);
    const tax = on.lines.find((l) => l.label.startsWith("Income Tax"));
    expect(tax?.amountAnnual).toBe(7200); // tax unchanged — no relief on the contribution
  });
  it("below the €20,000 enrolment threshold the toggle warns; above €80,000 it warns about the employee cap", () => {
    const low = calculatePaycheck(ieInput(18000, "single", "monthly", { ieMyFutureFund: true }));
    expect(low.warnings.some((w) => w.includes("€20,000"))).toBe(true);
    const high = calculatePaycheck(ieInput(100000, "single", "monthly", { ieMyFutureFund: true }));
    expect(high.warnings.some((w) => w.includes("€80,000"))).toBe(true);
  });
});

describe("Ireland overtime — contractual multiplier, Sunday premium is an input (research §2.6)", () => {
  it("€25/hr, 40 + 5 hrs at contractual 1.5x weekly: €1,000 + €187.50 = €1,187.50; premium €62.50", () => {
    const ot = overtimePayIE({ hourlyRate: 25, regularHoursPerWeek: 40, overtimeHoursPerWeek: 5, multiplier: 1.5 });
    expect(ot).toEqual({ regularPay: 1000, overtimePay: 187.5, overtimePremium: 62.5, sundayPay: 0, sundayPremium: 0, totalWeekly: 1187.5 });
  });
  it("Sunday hours need a Sunday multiplier: 5 Sunday hrs at 2x adds €250 (€125 premium)", () => {
    const ot = overtimePayIE({ hourlyRate: 25, regularHoursPerWeek: 40, overtimeHoursPerWeek: 0, multiplier: 1.5, sundayHoursPerWeek: 5, sundayMultiplier: 2 });
    expect(ot.sundayPay).toBe(250);
    expect(ot.sundayPremium).toBe(125);
    expect(ot.totalWeekly).toBe(1250);
  });
  it("multiplier below 1 is rejected; Sunday hours without a multiplier are rejected", () => {
    expect(() => overtimePayIE({ hourlyRate: 25, regularHoursPerWeek: 40, overtimeHoursPerWeek: 5, multiplier: 0.5 })).toThrow();
    expect(() => overtimePayIE({ hourlyRate: 25, regularHoursPerWeek: 40, overtimeHoursPerWeek: 0, multiplier: 1.5, sundayHoursPerWeek: 5 })).toThrow(/Sunday/);
  });
});

describe("adapter guards and circumstance warnings", () => {
  it("wrong tax year and negative pay throw; 2027 mode does not exist", () => {
    expect(() => calculatePaycheck(ieInput(50000, "single", "monthly", { taxYear: 2027 }))).toThrow(/2026/);
    expect(() => calculatePaycheck(ieInput(-100, "single"))).toThrow();
  });
  it("single parent: SRCOP €48,000 applied, Single Person Child Carer Credit warned as not included", () => {
    const r = calculatePaycheck(ieInput(50000, "single-parent", "monthly"));
    const tax = r.lines.find((l) => l.label.startsWith("Income Tax"));
    expect(tax?.amountAnnual).toBe(6400); // 20% x €48,000 + 40% x €2,000 − €4,000
    expect(r.warnings.some((w) => w.includes("Single Person Child Carer Credit"))).toBe(true);
  });
  it("two incomes without a lower earner's income warns and applies no increase", () => {
    const r = calculatePaycheck(ieInput(60000, "married-two", "monthly"));
    expect(r.warnings.some((w) => w.includes("lower earner"))).toBe(true);
    const tax = r.lines.find((l) => l.label.startsWith("Income Tax"));
    expect(tax?.amountAnnual).toBe(7400); // SRCOP €53,000, credits €6,000 (one employee credit only) — same as married, one income
  });
  it("two incomes with a €30,000 lower earner: SRCOP €83,000, tax €4,000", () => {
    const r = calculatePaycheck(ieInput(60000, "married-two", "monthly", { ieLowerEarnerAnnual: 30000 }));
    const tax = r.lines.find((l) => l.label.startsWith("Income Tax"));
    expect(tax?.amountAnnual).toBe(4000); // 20% x €60,000 − €8,000 credits
    expect(r.warnings.some((w) => w.includes("lower earner"))).toBe(false);
  });
});
