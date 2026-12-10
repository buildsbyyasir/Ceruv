/**
 * United Kingdom 2026/27 PAYE tax-engine tests.
 * Fixtures are the worked reference examples in
 * ~/workspace/ceruv/research/countries/gb-ie.md §1.9, verified against
 * GOV.UK (income-tax-rates page; rates and thresholds for employers
 * 2026 to 2027; repaying your student loan — read directly on gov.uk
 * 2026-12-10). Cross-check any Ceruv result against a payslip or
 * HMRC's PAYE tools.
 *
 * Method conventions (see src/lib/tax/gb-2026.ts header):
 *  - Income Tax is CUMULATIVE (annual figure, divided by periods).
 *  - National Insurance is PER PAY PERIOD against that period's
 *    Primary Threshold / Upper Earnings Limit. Annualised NI can
 *    differ from the annual-threshold method by a few pounds —
 *    Ex. UK-1: per-period NI £2,593.92 vs annual-method £2,594.40
 *    (£0.48 difference, not an error).
 *  - Per-period figures are rounded to the cent; with no YTD the
 *    per-period net is the annual net divided by the periods.
 */
import { describe, expect, it } from "vitest";
import {
  defaultTaxCode,
  GB_2026_DATASET_VERSION,
  incomeTaxAnnual,
  niAnnual,
  niForPeriod,
  overtimePayGB,
  parseTaxCode,
  pensionAnnual,
  personalAllowance,
  RUK_BRACKETS_2026,
  SCOTLAND_BRACKETS_2026,
  studentLoanAnnual,
} from "../src/lib/tax/gb-2026";
import { calculatePaycheck } from "../src/lib/tax/engine";
import type { Frequency } from "../src/lib/money";

const close = (a: number, b: number, tol = 0.02) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);

const gbInput = (annualGross: number, nation: "england" | "scotland" | "wales" | "northern-ireland", frequency: Frequency = "monthly", extra: Record<string, unknown> = {}) => ({
  countryCode: "GB" as const,
  taxYear: 2026,
  filingStatus: "single" as const, // the UK has no filing status; the GB adapter ignores this.
  annualGross,
  frequency,
  gbNation: nation,
  ...extra,
});

describe("Personal Allowance taper (gov.uk income-tax-rates)", () => {
  it("£12,570 below £100,000; £7,570 at £110,000; £0 at £125,140", () => {
    expect(personalAllowance(99999)).toBe(12570);
    expect(personalAllowance(100000)).toBe(12570);
    expect(personalAllowance(110000)).toBe(7570);
    expect(personalAllowance(125140)).toBe(0);
    expect(personalAllowance(200000)).toBe(0);
  });
  it("tax code 1257L -> £12,570; S1257L -> Scotland; 0T -> £0; BR throws", () => {
    expect(parseTaxCode("1257L")).toEqual({ allowance: 12570, prefixNation: "england", raw: "1257L" });
    expect(parseTaxCode("S1257L").prefixNation).toBe("scotland");
    expect(parseTaxCode("C1257L").prefixNation).toBe("wales");
    expect(parseTaxCode("0T").allowance).toBe(0);
    expect(() => parseTaxCode("BR")).toThrow();
    expect(() => parseTaxCode("D0")).toThrow();
    expect(defaultTaxCode("scotland")).toBe("S1257L");
    expect(defaultTaxCode("england")).toBe("1257L");
  });
});

describe("Ex. UK-1 — £45,000 England, monthly (research §1.9)", () => {
  it("tax £6,486.00; NI £2,593.92; take-home £35,920.08/yr, £2,993.34/mo", () => {
    const r = calculatePaycheck(gbInput(45000, "england"));
    expect(r.datasetVersion).toBe(GB_2026_DATASET_VERSION);
    expect(r.currency).toBe("GBP");
    expect(r.jurisdiction).toBe("GB-ENG");
    const tax = r.lines.find((l) => l.label.startsWith("Income Tax"));
    const ni = r.lines.find((l) => l.label.startsWith("National Insurance"));
    expect(tax?.amountAnnual).toBe(6486);
    expect(ni?.amountAnnual).toBe(2593.92);
    expect(r.netAnnual).toBe(35920.08);
    expect(r.netPerPeriod).toBe(2993.34);
    expect(r.grossPerPeriod).toBe(3750);
    // The £0.48 method difference, documented: annual-threshold NI
    // would be 8% x (45000 - 12570) = £2,594.40, not £2,593.92.
    expect(niAnnual(45000, "monthly")).toBe(2593.92);
    expect(0.08 * (45000 - 12570)).toBeCloseTo(2594.4, 2);
  });
});

describe("Ex. UK-2 — £60,000 Scotland, monthly (research §1.9)", () => {
  it("tax £13,182.05; NI £3,210.00; take-home £43,607.95/yr, £3,634.00/mo", () => {
    const r = calculatePaycheck(gbInput(60000, "scotland"));
    expect(r.jurisdiction).toBe("GB-SCT");
    const tax = r.lines.find((l) => l.label.startsWith("Income Tax"));
    const ni = r.lines.find((l) => l.label.startsWith("National Insurance"));
    expect(tax?.amountAnnual).toBe(13182.05);
    expect(ni?.amountAnnual).toBe(3210);
    expect(r.netAnnual).toBe(43607.95);
    expect(r.netPerPeriod).toBe(3634);
  });
  it("Scotland costs £1,750.05 more tax than rUK on the same £60,000", () => {
    const ruk = incomeTaxAnnual({ grossAnnual: 60000, nation: "england" });
    const sct = incomeTaxAnnual({ grossAnnual: 60000, nation: "scotland" });
    expect(ruk.tax).toBe(11432);
    expect(sct.tax).toBe(13182.05);
    expect(sct.tax - ruk.tax).toBeCloseTo(1750.05, 2);
  });
});

describe("taper through the adapter", () => {
  it("£110,000 England: allowance £7,570, tax £33,432", () => {
    const r = calculatePaycheck(gbInput(110000, "england"));
    expect(incomeTaxAnnual({ grossAnnual: 110000, nation: "england" }).allowance).toBe(7570);
    expect(incomeTaxAnnual({ grossAnnual: 110000, nation: "england" }).tax).toBe(33432);
    expect(r.warnings.some((w) => w.includes("taper"))).toBe(true);
  });
  it("£125,140 England: allowance £0, tax £42,516; £130,000: tax £44,703", () => {
    expect(incomeTaxAnnual({ grossAnnual: 125140, nation: "england" }).tax).toBe(42516);
    expect(incomeTaxAnnual({ grossAnnual: 130000, nation: "england" }).tax).toBe(44703);
  });
});

describe("National Insurance — per-period, Category A (gov.uk employers rates)", () => {
  it("weekly £1,040: 8% x (£967-£242) + 2% x £73 = £59.46 (UK-OT check)", () => {
    expect(niForPeriod({ grossPeriod: 1040, frequency: "weekly" })).toBe(59.46);
  });
  it("£10,000/yr monthly: below the £1,048 PT, NI is £0", () => {
    expect(niForPeriod({ grossPeriod: 10000 / 12, frequency: "monthly" })).toBe(0);
    expect(niAnnual(10000, "monthly")).toBe(0);
  });
  it("£60,000 fortnightly NI £3,210.22 — £0.22 per-period drift vs monthly £3,210.00", () => {
    expect(niAnnual(60000, "fortnightly")).toBe(3210.22);
    expect(niAnnual(60000, "monthly")).toBe(3210);
  });
  it("£45,000 4-weekly NI £2,593.24 — per-period thresholds, not annual/13", () => {
    expect(niAnnual(45000, "four-weekly")).toBe(2593.24);
  });
  it("semimonthly is not a UK pay frequency", () => {
    expect(() => calculatePaycheck(gbInput(45000, "england", "semimonthly"))).toThrow(/not a UK pay frequency/);
  });
  it("rUK and Scotland bands are the published tables", () => {
    expect(RUK_BRACKETS_2026).toEqual([
      { upTo: 37700, rate: 0.2 },
      { upTo: 125140, rate: 0.4 },
      { upTo: Infinity, rate: 0.45 },
    ]);
    expect(SCOTLAND_BRACKETS_2026[0]).toEqual({ upTo: 3967, rate: 0.19 });
    expect(SCOTLAND_BRACKETS_2026[5]).toEqual({ upTo: Infinity, rate: 0.48 });
  });
});

describe("student loan — thresholds verified directly on gov.uk 2026-12-10", () => {
  it("Plan 2 on £45,000: 9% x (£45,000-£29,385) = £1,405.35", () => {
    expect(studentLoanAnnual({ grossAnnual: 45000, plan: "plan-2" }).total).toBe(1405.35);
  });
  it("Postgraduate Loan on £45,000: 6% x (£45,000-£21,000) = £1,440; both plans stack", () => {
    expect(studentLoanAnnual({ grossAnnual: 45000, plan: "none", postgraduateLoan: true }).total).toBe(1440);
    expect(studentLoanAnnual({ grossAnnual: 45000, plan: "plan-2", postgraduateLoan: true }).total).toBe(2845.35);
  });
  it("below the threshold nothing is repaid; Plan 1 £26,900 / Plan 4 £33,795 / Plan 5 £25,000", () => {
    expect(studentLoanAnnual({ grossAnnual: 25000, plan: "plan-2" }).total).toBe(0);
    expect(studentLoanAnnual({ grossAnnual: 30000, plan: "plan-1" }).total).toBe(279);
    expect(studentLoanAnnual({ grossAnnual: 40000, plan: "plan-4" }).total).toBe(558.45);
    expect(studentLoanAnnual({ grossAnnual: 30000, plan: "plan-5" }).total).toBe(450);
  });
  it("adapter includes the loan as a deduction line and lowers take-home", () => {
    const r = calculatePaycheck(gbInput(45000, "england", "monthly", { studentLoanPlan: "plan-2" }));
    expect(r.lines.some((l) => l.label === "Student loan repayment" && l.amountAnnual === 1405.35)).toBe(true);
    close(r.netAnnual, 35920.08 - 1405.35);
  });
});

describe("workplace pension — optional, % of qualifying earnings", () => {
  it("5% of qualifying earnings on £45,000: gross contribution £1,938", () => {
    const p = pensionAnnual({ grossAnnual: 45000, employeePercent: 5, arrangement: "relief-at-source" });
    expect(p.grossContribution).toBe(1938);
    expect(p.employeeCost).toBe(1550.4); // relief at source: 80% from net pay
    expect(p.reducesTaxablePay).toBe(0);
    expect(p.reducesNiPay).toBe(0);
  });
  it("relief at source on £45,000: net £34,369.68/yr", () => {
    const r = calculatePaycheck(gbInput(45000, "england", "monthly", { pensionPercent: 5, pensionArrangement: "relief-at-source" }));
    expect(r.netAnnual).toBe(34369.68);
    expect(r.netPerPeriod).toBe(2864.14);
  });
  it("salary sacrifice on £45,000: tax £6,098.40, NI £2,438.88, net £34,524.72/yr", () => {
    // Taxable income £45,000 − £1,938 pension − £12,570 allowance = £30,492; 20% = £6,098.40.
    const r = calculatePaycheck(gbInput(45000, "england", "monthly", { pensionPercent: 5, pensionArrangement: "salary-sacrifice" }));
    const tax = r.lines.find((l) => l.label.startsWith("Income Tax"));
    const ni = r.lines.find((l) => l.label.startsWith("National Insurance"));
    expect(tax?.amountAnnual).toBe(6098.4);
    expect(ni?.amountAnnual).toBe(2438.88);
    expect(r.netAnnual).toBe(34524.72);
    expect(r.netPerPeriod).toBe(2877.06);
  });
  it("net-pay arrangement: tax falls, NI does not — net £34,369.68/yr (same as relief at source for a basic-rate taxpayer)", () => {
    // Tax £6,098.40 (as above), NI £2,593.92, pension £1,938 in full.
    // Net change vs no pension: −£1,938 + 20% tax relief (£387.60) = −£1,550.40 — exactly the relief-at-source cost.
    const r = calculatePaycheck(gbInput(45000, "england", "monthly", { pensionPercent: 5, pensionArrangement: "net-pay" }));
    const tax = r.lines.find((l) => l.label.startsWith("Income Tax"));
    const ni = r.lines.find((l) => l.label.startsWith("National Insurance"));
    expect(tax?.amountAnnual).toBe(6098.4);
    expect(ni?.amountAnnual).toBe(2593.92);
    expect(r.netAnnual).toBe(34369.68);
  });
  it("no pension by default: no pension line", () => {
    const r = calculatePaycheck(gbInput(45000, "england"));
    expect(r.lines.some((l) => l.label.startsWith("Workplace pension"))).toBe(false);
  });
});

describe("UK overtime — contractual multiplier, never statutory (research §1.5)", () => {
  it("£20/hr, 40 + 8 hrs at contractual 1.5x weekly: £800 + £240 = £1,040; premium £80", () => {
    // Premium is the amount above the regular rate: 8 hrs x (£30 − £20) = £80.
    const ot = overtimePayGB({ hourlyRate: 20, regularHoursPerWeek: 40, overtimeHoursPerWeek: 8, multiplier: 1.5 });
    expect(ot).toEqual({ regularPay: 800, overtimePay: 240, overtimePremium: 80, totalWeekly: 1040 });
  });
  it("multiplier below 1 is rejected — it must come from the contract", () => {
    expect(() => overtimePayGB({ hourlyRate: 20, regularHoursPerWeek: 40, overtimeHoursPerWeek: 8, multiplier: 0.5 })).toThrow();
  });
});

describe("adapter guards", () => {
  it("wrong tax year and negative pay throw; Wales uses rUK rates", () => {
    expect(() => calculatePaycheck(gbInput(45000, "england", "monthly", { taxYear: 2025 }))).toThrow(/2026\/27/);
    expect(() => calculatePaycheck(gbInput(-100, "england"))).toThrow();
    const wales = calculatePaycheck(gbInput(45000, "wales"));
    const england = calculatePaycheck(gbInput(45000, "england"));
    expect(wales.netAnnual).toBe(england.netAnnual);
  });
  it("S-code with England selected (and vice versa) warns", () => {
    const r = calculatePaycheck(gbInput(45000, "england", "monthly", { taxCode: "S1257L" }));
    expect(r.warnings.some((w) => w.includes("starts with S"))).toBe(true);
    const r2 = calculatePaycheck(gbInput(45000, "scotland", "monthly", { taxCode: "1257L" }));
    expect(r2.warnings.some((w) => w.includes("no S prefix"))).toBe(true);
  });
});
