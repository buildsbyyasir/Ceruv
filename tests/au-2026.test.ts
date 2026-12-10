/**
 * Australia 2025–26 payroll tax-engine tests.
 * Fixtures are the worked reference examples in
 * ~/workspace/ceruv/research/countries/au-sg.md §AU-8, verified against
 * ATO pages (resident tax rates; Medicare levy reduction; LITO;
 * HELP repayment thresholds and rates; Super Guarantee) read directly
 * on 2026-12-10. Cross-check any Ceruv result against a payslip or
 * the ATO's Tax Withheld Calculator.
 *
 * Method conventions (see src/lib/tax/au-2026.ts header):
 *  - ANNUAL LIABILITY is the primary figure; per-pay figures are the
 *    annual liability divided by the periods — NOT ATO PAYG
 *    withholding. The adapter and the UI must say so.
 *  - HELP uses the NEW marginal system from 2025–26 (15% of income
 *    ABOVE $67,000). The old $54,435 whole-income system is dead.
 *  - Super Guarantee (12%) is employer-paid and display-only.
 *  - Per-period figures are rounded to the cent; with no YTD the
 *    per-period net is the annual net divided by the periods.
 */
import { describe, expect, it } from "vitest";
import {
  AU_2026_DATASET_VERSION,
  helpAnnual,
  incomeTaxAnnualAU,
  litoAnnual,
  medicareLevyAnnual,
  overtimePayAU,
  superGuaranteeAnnual,
} from "../src/lib/tax/au-2026";
import { calculatePaycheck } from "../src/lib/tax/engine";
import type { Frequency } from "../src/lib/money";

const auInput = (annualGross: number, frequency: Frequency = "fortnightly", extra: Record<string, unknown> = {}) => ({
  countryCode: "AU" as const,
  taxYear: 2025, // FY 2025–26: taxYear is the year the financial year starts.
  filingStatus: "single" as const, // Australia has no filing status; the AU adapter ignores this.
  annualGross,
  frequency,
  ...extra,
});

describe("Dataset version", () => {
  it("is au-2026.1", () => {
    expect(AU_2026_DATASET_VERSION).toBe("au-2026.1");
  });
});

describe("Income tax — resident brackets, FY 2025–26 (ATO rates page)", () => {
  it("nil to $18,200; $4,288 at $45,000; $31,288 at $135,000; $51,638 at $190,000", () => {
    expect(incomeTaxAnnualAU({ grossAnnual: 18200 }).taxBeforeOffsets).toBe(0);
    expect(incomeTaxAnnualAU({ grossAnnual: 18201 }).taxBeforeOffsets).toBeCloseTo(0.16, 2);
    expect(incomeTaxAnnualAU({ grossAnnual: 45000 }).taxBeforeOffsets).toBe(4288);
    expect(incomeTaxAnnualAU({ grossAnnual: 135000 }).taxBeforeOffsets).toBe(31288);
    expect(incomeTaxAnnualAU({ grossAnnual: 190000 }).taxBeforeOffsets).toBe(51638);
    expect(incomeTaxAnnualAU({ grossAnnual: 200000 }).taxBeforeOffsets).toBe(56138);
  });
  it("2026–27: the 16% band becomes 15% — $4,020 at $45,000", () => {
    expect(incomeTaxAnnualAU({ grossAnnual: 45000, financialYear: "2026-27" }).taxBeforeOffsets).toBe(4020);
    expect(incomeTaxAnnualAU({ grossAnnual: 135000, financialYear: "2026-27" }).taxBeforeOffsets).toBe(31020);
  });
  it("foreign residents: 30% from the first dollar, no threshold", () => {
    expect(incomeTaxAnnualAU({ grossAnnual: 10000, resident: false }).taxBeforeOffsets).toBe(3000);
    expect(incomeTaxAnnualAU({ grossAnnual: 135000, resident: false }).taxBeforeOffsets).toBe(40500);
    // $40,500 + 37% × $55,000 + 45% × $10,000 = $65,350.
    expect(incomeTaxAnnualAU({ grossAnnual: 200000, resident: false }).taxBeforeOffsets).toBe(65350);
  });
  it("salary sacrifice reduces taxable income", () => {
    const r = incomeTaxAnnualAU({ grossAnnual: 90000, deductionsAnnual: 10000 });
    expect(r.taxableIncome).toBe(80000);
    expect(r.taxBeforeOffsets).toBe(14788);
  });
});

describe("LITO — Low Income Tax Offset (ATO)", () => {
  it("$700 up to $37,500; $325 at $45,000; $100 at $60,000; $0 at $66,667", () => {
    expect(litoAnnual(30000)).toBe(700);
    expect(litoAnnual(37500)).toBe(700);
    expect(litoAnnual(40000)).toBe(575);
    expect(litoAnnual(45000)).toBe(325);
    expect(litoAnnual(60000)).toBe(100);
    expect(litoAnnual(66667)).toBe(0);
    expect(litoAnnual(90000)).toBe(0);
  });
  it("foreign residents get no LITO", () => {
    expect(litoAnnual(30000, false)).toBe(0);
  });
});

describe("Medicare levy — 2% with shade-in (ATO, single no SAPTO)", () => {
  it("$0 at or below $28,011; shade-in; full 2% above $35,013", () => {
    expect(medicareLevyAnnual({ taxableIncome: 28011 }).levy).toBe(0);
    expect(medicareLevyAnnual({ taxableIncome: 28012 }).levy).toBeCloseTo(0.1, 2);
    // Shade-in: min(2% of $30,000, 10% of ($30,000 − $28,011)) = min(600, 198.90)
    expect(medicareLevyAnnual({ taxableIncome: 30000 }).levy).toBe(198.9);
    expect(medicareLevyAnnual({ taxableIncome: 30000 }).inShadeIn).toBe(true);
    expect(medicareLevyAnnual({ taxableIncome: 35013 }).levy).toBeCloseTo(700.26, 2);
    expect(medicareLevyAnnual({ taxableIncome: 40000 }).levy).toBe(800);
    expect(medicareLevyAnnual({ taxableIncome: 90000 }).levy).toBe(1800);
  });
  it("family thresholds rise per child: $47,238 + $4,338/child (lower)", () => {
    expect(medicareLevyAnnual({ taxableIncome: 47238, household: "family" }).levy).toBe(0);
    expect(medicareLevyAnnual({ taxableIncome: 50000, household: "family", children: 1 }).levy).toBe(0);
    // Lower threshold with 1 child: $47,238 + $4,338 = $51,576. Levy = min(2% × $60,000, 10% × $8,424) = $842.40.
    expect(medicareLevyAnnual({ taxableIncome: 60000, household: "family", children: 1 }).levy).toBeCloseTo(842.4, 2);
  });
  it("foreign residents pay no Medicare levy", () => {
    expect(medicareLevyAnnual({ taxableIncome: 90000, resident: false }).levy).toBe(0);
  });
});

describe("HELP / HECS — NEW marginal system from 2025–26 (ATO)", () => {
  it("ATO example: repayment income $80,000 → $1,950 (15% of $13,000 above $67,000)", () => {
    expect(helpAnnual({ repaymentIncome: 80000, hasHelpDebt: true }).repayment).toBe(1950);
  });
  it("nil at or below $67,000 — the old system would wrongly charge $600 at $60,000", () => {
    expect(helpAnnual({ repaymentIncome: 60000, hasHelpDebt: true }).repayment).toBe(0);
    expect(helpAnnual({ repaymentIncome: 67000, hasHelpDebt: true }).repayment).toBe(0);
    expect(helpAnnual({ repaymentIncome: 67001, hasHelpDebt: true }).repayment).toBeCloseTo(0.15, 2);
  });
  it("$8,700 at $125,000; $8,700 + 17% above; 10% of TOTAL income above $179,285", () => {
    expect(helpAnnual({ repaymentIncome: 125000, hasHelpDebt: true }).repayment).toBe(8700);
    expect(helpAnnual({ repaymentIncome: 150000, hasHelpDebt: true }).repayment).toBe(12950);
    expect(helpAnnual({ repaymentIncome: 179285, hasHelpDebt: true }).repayment).toBeCloseTo(17928.45, 2);
    expect(helpAnnual({ repaymentIncome: 200000, hasHelpDebt: true }).repayment).toBe(20000);
  });
  it("no debt → no repayment, whatever the income", () => {
    expect(helpAnnual({ repaymentIncome: 200000, hasHelpDebt: false }).repayment).toBe(0);
    expect(helpAnnual({ repaymentIncome: 200000 }).repayment).toBe(0);
  });
  it("2026–27 thresholds: nil to $69,528; $9,028 at $129,717", () => {
    expect(helpAnnual({ repaymentIncome: 69528, hasHelpDebt: true, financialYear: "2026-27" }).repayment).toBe(0);
    expect(helpAnnual({ repaymentIncome: 129717, hasHelpDebt: true, financialYear: "2026-27" }).repayment).toBeCloseTo(9028.35, 2);
  });
});

describe("Super Guarantee — 12% employer-paid, display-only (ATO)", () => {
  it("12% of OTE; capped at the $250,000 maximum base", () => {
    expect(superGuaranteeAnnual(90000)).toBe(10800);
    expect(superGuaranteeAnnual(250000)).toBe(30000);
    expect(superGuaranteeAnnual(300000)).toBe(30000);
    expect(superGuaranteeAnnual(0)).toBe(0);
  });
});

describe("Overtime — award pattern, user inputs (Fair Work)", () => {
  it("research AU-OT: $30/hr, 38 + 6h → regular $1,140, OT $90 + $240, total $1,470/week", () => {
    const r = overtimePayAU({ hourlyRate: 30, ordinaryHoursPerWeek: 38, overtimeHoursPerWeek: 6 });
    expect(r.regularPay).toBe(1140);
    expect(r.overtimePay).toBe(330);
    expect(r.overtimePremium).toBe(150);
    expect(r.totalWeekly).toBe(1470);
  });
  it("first-3-hours-at-150% awards are supported as an input", () => {
    const r = overtimePayAU({ hourlyRate: 30, ordinaryHoursPerWeek: 38, overtimeHoursPerWeek: 6, firstTierHours: 3 });
    expect(r.overtimePay).toBe(315);
    expect(r.totalWeekly).toBe(1455);
  });
  it("Sunday hours at 200% by default, as a user input", () => {
    const r = overtimePayAU({ hourlyRate: 30, ordinaryHoursPerWeek: 38, overtimeHoursPerWeek: 0, sundayHoursPerWeek: 4 });
    expect(r.sundayPay).toBe(240);
    expect(r.totalWeekly).toBe(1380);
  });
  it("multipliers below 1× throw — rates come from the award, not from statute", () => {
    expect(() => overtimePayAU({ hourlyRate: 30, ordinaryHoursPerWeek: 38, overtimeHoursPerWeek: 2, firstTierMultiplier: 1 })).not.toThrow();
    expect(() => overtimePayAU({ hourlyRate: 30, ordinaryHoursPerWeek: 38, overtimeHoursPerWeek: 2, firstTierMultiplier: 0.5 })).toThrow();
  });
});

describe("Worked examples — research au-sg.md §AU-8", () => {
  it("AU-1: $90,000 resident, 2025–26, no HELP → take-home $70,412/yr; $2,708.15/fortnight", () => {
    const r = calculatePaycheck(auInput(90000, "fortnightly"));
    expect(r.annualFederalLiability).toBe(17788);
    expect(r.medicareLevyAnnual).toBe(1800);
    expect(r.helpAnnual).toBe(0);
    expect(r.superGuaranteeAnnual).toBe(10800);
    expect(r.netAnnual).toBe(70412);
    expect(r.netPerPeriod).toBe(2708.15);
    expect(r.grossPerPeriod).toBeCloseTo(3461.54, 2);
    expect(r.datasetVersion).toBe("au-2026.1");
    expect(r.currency).toBe("AUD");
    expect(r.warnings.join(" ")).toMatch(/PAYG/);
  });
  it("AU-2: $60,000 resident, 2025–26, HELP debt → take-home $50,112/yr (HELP $0 under the new system)", () => {
    const r = calculatePaycheck(auInput(60000, "fortnightly", { auHasHelpDebt: true }));
    expect(r.annualFederalLiability).toBe(8688); // $8,788 tax less $100 LITO
    expect(r.medicareLevyAnnual).toBe(1200);
    expect(r.helpAnnual).toBe(0);
    expect(r.netAnnual).toBe(50112);
    expect(r.netPerPeriod).toBe(1927.38);
  });
  it("AU-1 monthly: $70,412/yr → $5,867.67/month", () => {
    const r = calculatePaycheck(auInput(90000, "monthly"));
    expect(r.netPerPeriod).toBe(5867.67);
  });
  it("AU-2 with a HELP debt at $80,000: HELP $1,950 is deducted", () => {
    const r = calculatePaycheck(auInput(80000, "fortnightly", { auHasHelpDebt: true }));
    expect(r.helpAnnual).toBe(1950);
    // Tax $14,788 (no LITO above $66,667) + Medicare $1,600 + HELP $1,950.
    expect(r.annualFederalLiability).toBe(14788);
    expect(r.netAnnual).toBe(61662);
  });
});

describe("Adapter constraints", () => {
  it("foreign resident: 30% tax, no LITO, no Medicare levy", () => {
    const r = calculatePaycheck(auInput(60000, "fortnightly", { auResidency: "non-resident" }));
    expect(r.annualFederalLiability).toBe(18000);
    expect(r.medicareLevyAnnual).toBe(0);
    expect(r.netAnnual).toBe(42000);
  });
  it("working-holiday makers throw — separate schedule, not modelled", () => {
    expect(() => calculatePaycheck(auInput(60000, "fortnightly", { auResidency: "working-holiday" }))).toThrow(/Working-holiday/);
  });
  it("semimonthly and four-weekly pay throw — not Australian pay frequencies", () => {
    expect(() => calculatePaycheck(auInput(60000, "semimonthly"))).toThrow(/not an Australian pay frequency/);
    expect(() => calculatePaycheck(auInput(60000, "four-weekly"))).toThrow(/not an Australian pay frequency/);
  });
  it("2026–27 mode is not offered — Medicare thresholds unpublished", () => {
    expect(() => calculatePaycheck({ ...auInput(60000), taxYear: 2026 })).toThrow(/2025–26/);
  });
  it("salary sacrifice reduces tax and Medicare, but counts back for HELP", () => {
    const base = calculatePaycheck(auInput(80000, "fortnightly", { auHasHelpDebt: true }));
    const sac = calculatePaycheck(auInput(80000, "fortnightly", { auHasHelpDebt: true, auSalarySacrificeAnnual: 10000 }));
    expect(sac.annualFederalLiability).toBeLessThan(base.annualFederalLiability);
    expect(sac.medicareLevyAnnual ?? 0).toBeLessThan(base.medicareLevyAnnual ?? 0);
    // HELP is charged on repayment income (taxable + sacrificed) = $80,000 either way.
    expect(sac.helpAnnual).toBe(base.helpAnnual);
    expect(sac.helpAnnual).toBe(1950);
  });
  it("Medicare shade-in: $30,000 single → levy $198.90, flagged in the result", () => {
    const r = calculatePaycheck(auInput(30000, "fortnightly"));
    expect(r.medicareLevyAnnual).toBe(198.9);
    expect(r.medicareShadeIn).toBe(true);
    expect(r.warnings.join(" ")).toMatch(/Medicare levy thresholds are disputed/);
  });
  it("marginal rate at $90,000 resident: 30% tax + 2% Medicare = 32%", () => {
    const r = calculatePaycheck(auInput(90000, "fortnightly"));
    expect(r.marginalRate).toBe(0.32);
  });
});
