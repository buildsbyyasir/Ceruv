import { describe, expect, it } from "vitest";
import { calculatePaycheck } from "../src/lib/tax/engine";
import {
  IN_2026_DATASET_VERSION,
  epfEmployeeAnnual,
  esiEmployeeAnnual,
  hraExemptAnnual,
  incomeTaxAnnualIN,
  overtimePayIN,
  professionalTaxAnnual,
} from "../src/lib/tax/in-2026";

/**
 * India FY 2025–26 (AY 2026–27) — worked examples from the
 * research file (in-jp.md §7), arithmetic checked by computation,
 * plus the surcharge / 87A marginal-relief / HRA / EPF / ESI /
 * professional-tax rules re-verified on official pages in this
 * build (ITD AY 2026-27 rates page, Gazette S.O. 5109(E)).
 *
 * Assumptions for IN-1/IN-2: resident, under 60, salary income
 * only. IN-1: basic ₹50,000/mo, EPF capped at ₹25,000, PT
 * ₹200/mo (the research vector's stated assumption — the state
 * rate is not part of the vector, so the custom-PT input is used).
 */

const base = {
  countryCode: "IN" as const,
  taxYear: 2026,
  filingStatus: "single" as const,
  frequency: "monthly" as const,
};

describe("IN-1 — ₹15,00,000 gross/yr, new regime", () => {
  const r = calculatePaycheck({
    ...base,
    annualGross: 1500000,
    inBasicDaMonthly: 50000,
    inEpfCapped: true,
    inEpfCeilingMonthly: 25000,
    inPtState: "other",
    inCustomPtMonthly: 200,
  });

  it("matches the worked example exactly", () => {
    expect(r.datasetVersion).toBe(IN_2026_DATASET_VERSION);
    // Taxable 14,25,000: slab 20,000 + 40,000 + 15% × 2,25,000 = 93,750; cess 4% = 3,750; total 97,500.
    expect(r.inNewTaxAnnual).toBe(97500);
    expect(r.inNewTaxableAnnual).toBe(1425000);
    expect(r.inEpfAnnual).toBe(36000);
    expect(r.inPtAnnual).toBe(2400);
    expect(r.netAnnual).toBe(1364100);
    expect(r.netPerPeriod).toBe(113675);
    expect(r.marginalRate).toBeCloseTo(0.15, 4);
  });

  it("shows the old regime as more expensive at this deduction level", () => {
    // Old, no deductions: taxable 14,50,000; slab 12,500 + 20% × 5,00,000 + 30% × 4,50,000 = 2,47,500; cess 9,900; total 2,57,400.
    expect(r.inOldTaxAnnual).toBe(257400);
    expect(r.inBetterRegime).toBe("new");
  });
});

describe("IN-2 — ₹10,00,000 gross/yr, old vs new (tax only)", () => {
  const r = calculatePaycheck({
    ...base,
    annualGross: 1000000,
    inDeductions80CAnnual: 150000,
    inPtState: "none",
    inEpfCapped: true,
    inBasicDaMonthly: 40000,
  });

  it("new regime tax is ₹0 (§87A)", () => {
    // Taxable 9,25,000: slab 20,000 + 10% × 1,25,000 = 32,500; §87A rebate (≤ ₹12L) cancels it.
    expect(r.inNewTaxAnnual).toBe(0);
    expect(r.inNewTaxableAnnual).toBe(925000);
  });

  it("old regime tax is ₹75,400 with ₹1.5L 80C", () => {
    // Taxable 8,00,000: slab 12,500 + 20% × 3,00,000 = 72,500; cess 4% = 2,900; total 75,400.
    expect(r.inOldTaxAnnual).toBe(75400);
    expect(r.inOldTaxableAnnual).toBe(800000);
    expect(r.inBetterRegime).toBe("new");
  });
});

describe("§87A rebate and marginal relief (new regime)", () => {
  it("taxable exactly ₹12,00,000 pays ₹0", () => {
    const t = incomeTaxAnnualIN({ gross: 1275000, regime: "new" });
    expect(t.taxableIncome).toBe(1200000);
    expect(t.slabTax).toBe(60000);
    expect(t.rebate87A).toBe(60000);
    expect(t.totalTax).toBe(0);
  });

  it("taxable ₹12,50,000 is capped at the excess over ₹12 lakh", () => {
    const t = incomeTaxAnnualIN({ gross: 1325000, regime: "new" });
    expect(t.taxableIncome).toBe(1250000);
    // Slab tax 60,000 + 15% × 50,000 = 67,500; capped at the 50,000 excess.
    expect(t.slabTax).toBe(67500);
    expect(t.marginalRelief87A).toBe(17500);
    expect(t.cess).toBe(2000);
    expect(t.totalTax).toBe(52000);
  });

  it("old regime rebate is ₹12,500 at taxable ≤ ₹5 lakh, no marginal relief", () => {
    const t = incomeTaxAnnualIN({ gross: 550000, regime: "old" });
    expect(t.taxableIncome).toBe(500000);
    expect(t.slabTax).toBe(12500);
    expect(t.rebate87A).toBe(12500);
    expect(t.totalTax).toBe(0);
    const t2 = incomeTaxAnnualIN({ gross: 560000, regime: "old" });
    expect(t2.taxableIncome).toBe(510000);
    expect(t2.rebate87A).toBe(0);
    expect(t2.marginalRelief87A).toBe(0);
  });

  it("non-residents get no §87A rebate", () => {
    const t = incomeTaxAnnualIN({ gross: 1275000, regime: "new", resident: false });
    expect(t.rebate87A).toBe(0);
    expect(t.totalTax).toBe(62400); // 60,000 + 4% cess
  });
});

describe("surcharge with marginal relief (new regime)", () => {
  it("₹51 lakh taxable: surcharge cut from ₹1,11,000 to ₹70,000 by marginal relief", () => {
    // Slab tax 3,00,000 + 30% × 27,00,000 = 11,10,000; surcharge 10% = 1,11,000.
    // Tax at ₹50L is 10,80,000; cap = 10,80,000 + 1,00,000 excess = 11,80,000.
    const t = incomeTaxAnnualIN({ gross: 5175000, regime: "new" });
    expect(t.taxableIncome).toBe(5100000);
    expect(t.slabTax).toBe(1110000);
    expect(t.surchargeBeforeRelief).toBe(111000);
    expect(t.surchargeMarginalRelief).toBe(41000);
    expect(t.surcharge).toBe(70000);
    expect(t.cess).toBe(47200);
    expect(t.totalTax).toBe(1227200);
  });

  it("₹60 lakh taxable: surcharge applies in full (no relief)", () => {
    const t = incomeTaxAnnualIN({ gross: 6075000, regime: "new" });
    expect(t.taxableIncome).toBe(6000000);
    expect(t.slabTax).toBe(1380000);
    expect(t.surcharge).toBe(138000);
    expect(t.surchargeMarginalRelief).toBe(0);
    expect(t.totalTax).toBe(1578720); // (13,80,000 + 1,38,000) × 1.04 = 15,78,720
  });

  it("new regime caps surcharge at 25% above ₹5 crore; old reaches 37%", () => {
    const tNew = incomeTaxAnnualIN({ gross: 60075000, regime: "new" });
    expect(tNew.surcharge).toBeCloseTo(tNew.slabTax * 0.25, 0);
    const tOld = incomeTaxAnnualIN({ gross: 60050000, regime: "old" });
    expect(tOld.surcharge).toBeCloseTo(tOld.slabTax * 0.37, 0);
  });
});

describe("old-regime age bands", () => {
  it("60–79: nil to ₹3 lakh", () => {
    const t = incomeTaxAnnualIN({ gross: 1000000, regime: "old", ageBand: "60-79" });
    expect(t.taxableIncome).toBe(950000);
    // 10,000 + 20% × 4,50,000 = 1,00,000; cess 4,000.
    expect(t.totalTax).toBe(104000);
  });

  it("under 60 on the same salary pays more", () => {
    const t = incomeTaxAnnualIN({ gross: 1000000, regime: "old", ageBand: "under60" });
    // 12,500 + 20% × 4,50,000 = 1,02,500; cess 4,100.
    expect(t.totalTax).toBe(106600);
  });

  it("80+: nil to ₹5 lakh", () => {
    const t = incomeTaxAnnualIN({ gross: 1000000, regime: "old", ageBand: "80plus" });
    expect(t.taxableIncome).toBe(950000);
    // 20% × 4,50,000 = 90,000; cess 3,600.
    expect(t.totalTax).toBe(93600);
  });
});

describe("HRA exemption — Rule 2A least-of-three", () => {
  it("metro, basic ₹50,000/mo, HRA ₹20,000/mo, rent ₹18,000/mo: ₹1,56,000", () => {
    // Limbs: HRA 2,40,000; rent − 10% basic = 2,16,000 − 60,000 = 1,56,000; 50% basic = 3,00,000.
    expect(hraExemptAnnual({ basicDaAnnual: 600000, hraReceivedAnnual: 240000, rentPaidAnnual: 216000, metro: true })).toBe(156000);
  });

  it("non-metro caps the third limb at 40%", () => {
    // Limbs: HRA 6,00,000; rent − 10% = 5,40,000; 40% basic = 2,40,000.
    expect(hraExemptAnnual({ basicDaAnnual: 600000, hraReceivedAnnual: 600000, rentPaidAnnual: 600000, metro: false })).toBe(240000);
  });

  it("rent below 10% of basic gives no exemption", () => {
    expect(hraExemptAnnual({ basicDaAnnual: 600000, hraReceivedAnnual: 240000, rentPaidAnnual: 50000, metro: true })).toBe(0);
  });

  it("no HRA received or no rent paid gives no exemption", () => {
    expect(hraExemptAnnual({ basicDaAnnual: 600000, hraReceivedAnnual: 0, rentPaidAnnual: 216000, metro: true })).toBe(0);
  });
});

describe("EPF — capped vs full, ₹25,000 vs ₹15,000 ceiling", () => {
  it("basic ₹50,000/mo capped at ₹25,000: ₹3,000/mo employee", () => {
    const e = epfEmployeeAnnual({ basicDaMonthly: 50000, capped: true, ceilingMonthly: 25000 });
    expect(e.employeeAnnual).toBe(36000);
    // Employer: EPS 8.33% × 25,000 = 2,082.50/mo; EPF 3,000 − 2,082.50 = 917.50/mo.
    expect(e.employerEpsAnnual).toBe(24990);
    expect(e.employerEpfAnnual).toBe(11010);
    expect(e.employerTotalAnnual).toBe(36000);
  });

  it("basic ₹50,000/mo on full basic: ₹6,000/mo employee", () => {
    const e = epfEmployeeAnnual({ basicDaMonthly: 50000, capped: false, ceilingMonthly: 25000 });
    expect(e.employeeAnnual).toBe(72000);
    // EPS is still capped at the ceiling: 8.33% × 25,000; the rest of the employer's 12% goes to EPF.
    expect(e.employerEpsAnnual).toBe(24990);
    expect(e.employerEpfAnnual).toBe(47010);
  });

  it("₹15,000 ceiling (FY 2025-26 payslips): ₹1,800/mo employee", () => {
    const e = epfEmployeeAnnual({ basicDaMonthly: 50000, capped: true, ceilingMonthly: 15000 });
    expect(e.employeeAnnual).toBe(21600);
  });

  it("basic below the ceiling is unaffected by the toggle", () => {
    const capped = epfEmployeeAnnual({ basicDaMonthly: 20000, capped: true, ceilingMonthly: 25000 });
    const full = epfEmployeeAnnual({ basicDaMonthly: 20000, capped: false, ceilingMonthly: 25000 });
    expect(capped.employeeAnnual).toBe(28800);
    expect(full.employeeAnnual).toBe(28800);
  });
});

describe("ESI — coverage ceiling, not a cap", () => {
  it("monthly gross ₹20,000: covered, 0.75% on full gross", () => {
    const e = esiEmployeeAnnual({ monthlyGrossBase: 20000, monthlyGrossForContribution: 20000 });
    expect(e.covered).toBe(true);
    expect(e.employeeAnnual).toBe(1800);
    expect(e.employerAnnual).toBe(7800);
  });

  it("monthly gross ₹25,000: not covered, ₹0", () => {
    const e = esiEmployeeAnnual({ monthlyGrossBase: 25000, monthlyGrossForContribution: 25000 });
    expect(e.covered).toBe(false);
    expect(e.employeeAnnual).toBe(0);
  });

  it("disabled ceiling is ₹25,000", () => {
    const e = esiEmployeeAnnual({ monthlyGrossBase: 25000, monthlyGrossForContribution: 25000, disabled: true });
    expect(e.covered).toBe(true);
    expect(e.employeeAnnual).toBe(2250);
  });
});

describe("professional tax — verified states only", () => {
  it("Maharashtra men: nil to ₹7,500, ₹175 to ₹10,000, ₹2,500 above", () => {
    expect(professionalTaxAnnual({ state: "maharashtra", monthlyGross: 7000, gender: "male" }).annual).toBe(0);
    expect(professionalTaxAnnual({ state: "maharashtra", monthlyGross: 9000, gender: "male" }).annual).toBe(2100);
    const top = professionalTaxAnnual({ state: "maharashtra", monthlyGross: 125000, gender: "male" });
    expect(top.annual).toBe(2500);
    expect(top.monthly).toBe(200);
    expect(top.februaryMonthly).toBe(300);
  });

  it("Maharashtra women: nil to ₹25,000", () => {
    expect(professionalTaxAnnual({ state: "maharashtra", monthlyGross: 20000, gender: "female" }).annual).toBe(0);
    expect(professionalTaxAnnual({ state: "maharashtra", monthlyGross: 30000, gender: "female" }).annual).toBe(2500);
  });

  it("Karnataka: nil below ₹25,000, ₹2,500 at and above", () => {
    expect(professionalTaxAnnual({ state: "karnataka", monthlyGross: 24000 }).annual).toBe(0);
    const top = professionalTaxAnnual({ state: "karnataka", monthlyGross: 25000 });
    expect(top.annual).toBe(2500);
    expect(top.februaryMonthly).toBe(300);
  });

  it("West Bengal: five bands, ₹2,400 at the top", () => {
    expect(professionalTaxAnnual({ state: "west-bengal", monthlyGross: 10000 }).annual).toBe(0);
    expect(professionalTaxAnnual({ state: "west-bengal", monthlyGross: 12000 }).annual).toBe(1320);
    expect(professionalTaxAnnual({ state: "west-bengal", monthlyGross: 20000 }).annual).toBe(1560);
    expect(professionalTaxAnnual({ state: "west-bengal", monthlyGross: 30000 }).annual).toBe(1800);
    expect(professionalTaxAnnual({ state: "west-bengal", monthlyGross: 50000 }).annual).toBe(2400);
  });

  it("Telangana: nil to ₹15,000, ₹150 to ₹20,000, ₹2,500 above", () => {
    expect(professionalTaxAnnual({ state: "telangana", monthlyGross: 15000 }).annual).toBe(0);
    expect(professionalTaxAnnual({ state: "telangana", monthlyGross: 18000 }).annual).toBe(1800);
    expect(professionalTaxAnnual({ state: "telangana", monthlyGross: 30000 }).annual).toBe(2500);
  });

  it("Delhi: no professional tax; other: custom monthly amount", () => {
    expect(professionalTaxAnnual({ state: "delhi", monthlyGross: 100000 }).annual).toBe(0);
    expect(professionalTaxAnnual({ state: "other", monthlyGross: 100000, customMonthly: 200 }).annual).toBe(2400);
    expect(professionalTaxAnnual({ state: "none", monthlyGross: 100000 }).annual).toBe(0);
  });
});

describe("overtime — Factories Act 2×", () => {
  it("₹500/h, 5 h/week at 2×: ₹2,60,000/yr, premium ₹1,30,000", () => {
    const o = overtimePayIN({ hourlyRate: 500, overtimeHoursWeekly: 5, multiplier: 2 });
    expect(o.overtimePayAnnual).toBe(260000);
    expect(o.overtimePremiumAnnual).toBe(130000);
    expect(o.overtimeHoursAnnual).toBe(260);
  });

  it("default multiplier is 2×", () => {
    const o = overtimePayIN({ hourlyRate: 500, overtimeHoursWeekly: 5 });
    expect(o.overtimePayAnnual).toBe(260000);
  });

  it("multiplier below 1.0 throws", () => {
    expect(() => overtimePayIN({ hourlyRate: 500, overtimeHoursWeekly: 5, multiplier: 0.5 })).toThrow(/below 1.0/);
  });
});

describe("adapter guards", () => {
  it("throws for a non-2026 tax year", () => {
    expect(() => calculatePaycheck({ ...base, annualGross: 1000000, taxYear: 2027 })).toThrow(/2026/);
  });

  it("throws for semimonthly (not an India pay frequency)", () => {
    expect(() => calculatePaycheck({ ...base, annualGross: 1000000, frequency: "semimonthly" })).toThrow(/not an India pay frequency/);
  });

  it("throws for an EPF ceiling that is neither ₹15,000 nor ₹25,000", () => {
    expect(() => calculatePaycheck({ ...base, annualGross: 1000000, inEpfCeilingMonthly: 20000 })).toThrow(/₹25,000\/month/);
  });

  it("defaults basic + DA to 40% of monthly gross when not entered", () => {
    // Gross ₹12,00,000/yr → monthly ₹1,00,000 → basic ₹40,000/mo → EPF capped ₹3,000/mo = ₹36,000/yr.
    const r = calculatePaycheck({ ...base, annualGross: 1200000, inPtState: "none" });
    expect(r.inEpfAnnual).toBe(36000);
  });

  it("old regime still loses even with large deductions at ₹20 lakh", () => {
    // Old: taxable 20,00,000 − 50,000 − 2,04,000 (HRA) − 1,50,000 − 50,000 = 15,46,000;
    // slab 12,500 + 20% × 5,00,000 + 30% × 5,46,000 = 2,76,300; cess 11,052; total 2,87,352.
    // New: taxable 19,25,000 → slab 20,000 + 40,000 + 60,000 + 65,000 = 1,85,000; cess 7,400; total 1,92,400.
    // New still wins — the old regime needs a much larger deduction stack (e.g. home-loan interest + 80D + NPS) to win.
    const r = calculatePaycheck({
      ...base,
      annualGross: 2000000,
      inDeductions80CAnnual: 150000,
      inHraReceivedAnnual: 300000,
      inRentPaidAnnual: 300000,
      inHraMetro: true,
      inBasicDaMonthly: 80000,
      inOtherDeductionsAnnual: 50000,
      inPtState: "none",
    });
    expect(r.inHraExemptAnnual).toBe(204000); // rent 3,00,000 − 10% × 9,60,000 = 2,04,000 (binding limb)
    expect(r.inOldTaxAnnual).toBe(287352);
    expect(r.inNewTaxAnnual).toBe(192400);
    expect(r.inBetterRegime).toBe("new");
  });
});
