/**
 * Singapore YA2026 tax-engine tests.
 * Fixtures are the worked reference examples in
 * ~/workspace/ceruv/research/countries/au-sg.md §SG-7, verified
 * against IRAS (tax rates, reliefs, sample calculations), the CPF
 * Board (2026 contribution rates, $8,000/month OW ceiling, $102,000
 * annual ceiling) and MOM (Employment Act Part IV overtime) — read
 * 2026-12-10. Cross-check any Ceruv result against IRAS myTax or
 * the CPF Board's contribution calculator.
 *
 * Method conventions (see src/lib/tax/sg-2026.ts header):
 *  - YA2026 = income earned in calendar 2025. There is NO monthly
 *    withholding: IRAS bills the following year. The calculator shows
 *    TWO numbers — "in bank each month" (gross − employee CPF) and
 *    "set aside for tax" (annual tax ÷ 12). Net = gross − CPF − tax.
 *  - Tax is charged on CHARGEABLE income (assessable − reliefs,
 *    total reliefs capped at $80,000). Never gross as chargeable.
 *  - CPF: Ordinary Wages capped at $8,000/month ($96,000 a year);
 *    bonus / AWS is Additional Wages, CPF-able only up to the
 *    $102,000 annual salary ceiling. Total CPF capped at $37,740.
 *  - Non-residents: 15% flat or resident rates, whichever is
 *    HIGHER, with no personal reliefs; director's fees 24% flat.
 *  - Per-period figures are rounded to the cent.
 */
import { describe, expect, it } from "vitest";
import {
  SG_2026_DATASET_VERSION,
  SG_CPF_ANNUAL_CEILING,
  SG_CPF_ANNUAL_LIMIT,
  SG_CPF_OW_CEILING_MONTHLY,
  SG_RELIEF_CAP,
  cpfAnnual,
  cpfRates,
  earnedIncomeRelief,
  incomeTaxAnnualSG,
  marginalRateSG,
  overtimePaySG,
  progressiveTaxSG,
  totalReliefsSG,
} from "../src/lib/tax/sg-2026";
import { calculatePaycheck } from "../src/lib/tax/engine";
import type { Frequency } from "../src/lib/money";

const close = (a: number, b: number, tol = 0.02) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);

const sgInput = (annualGross: number, age: number, frequency: Frequency = "monthly", extra: Record<string, unknown> = {}) => ({
  countryCode: "SG" as const,
  taxYear: 2026, // YA2026 (income year 2025).
  filingStatus: "single" as const, // Singapore has no filing status; the SG adapter ignores this.
  annualGross,
  frequency,
  sgAge: age,
  ...extra,
});

describe("dataset version", () => {
  it("is sg-2026.1", () => {
    expect(SG_2026_DATASET_VERSION).toBe("sg-2026.1");
  });
});

describe("resident progressive rates (IRAS — tax rates hub)", () => {
  it("charges 0% to $20,000, then 2% / 3.5% / 7% / 11.5% / 15% / 18% / 19% / 19.5% / 20% / 22% / 23% / 24%", () => {
    expect(progressiveTaxSG(20000)).toBe(0);
    expect(progressiveTaxSG(30000)).toBe(200);
    expect(progressiveTaxSG(40000)).toBe(550);
    expect(progressiveTaxSG(80000)).toBe(3350);
    expect(progressiveTaxSG(120000)).toBe(7950);
    expect(progressiveTaxSG(160000)).toBe(13950);
    expect(progressiveTaxSG(200000)).toBe(21150);
    expect(progressiveTaxSG(240000)).toBe(28750);
    // The 19.5% band ($240,001–$280,000) and 20% band ($280,001–
    // $320,000) are in the IRAS table — a table jumping from 19%
    // straight to 22% is wrong.
    expect(progressiveTaxSG(280000)).toBe(36550);
    expect(progressiveTaxSG(320000)).toBe(44550);
    expect(progressiveTaxSG(500000)).toBe(84150);
    expect(progressiveTaxSG(1000000)).toBe(199150);
    expect(progressiveTaxSG(1100000)).toBe(223150);
  });

  it("marginal rate steps through the bands", () => {
    expect(marginalRateSG(19999)).toBe(0);
    expect(marginalRateSG(20000)).toBe(0.02);
    expect(marginalRateSG(120000)).toBe(0.15);
    expect(marginalRateSG(240000)).toBe(0.195);
    expect(marginalRateSG(1000000)).toBe(0.24);
  });
});

describe("personal reliefs (IRAS — tax reliefs)", () => {
  it("Earned Income Relief is $1,000 below 55, $6,000 at 55–59, $8,000 at 60+", () => {
    expect(earnedIncomeRelief(35)).toBe(1000);
    expect(earnedIncomeRelief(54)).toBe(1000);
    expect(earnedIncomeRelief(55)).toBe(6000);
    expect(earnedIncomeRelief(59)).toBe(6000);
    expect(earnedIncomeRelief(60)).toBe(8000);
    expect(earnedIncomeRelief(64)).toBe(8000);
  });

  it("total reliefs are capped at $80,000 (IRAS worked example: Mrs Chua, $86,650 claimed → $80,000)", () => {
    const r = totalReliefsSG({ age: 60, cpfEmployeeAnnual: 20400, otherReliefsAnnual: 60000 });
    expect(r.earnedIncomeRelief).toBe(8000);
    expect(r.cpfRelief).toBe(20400);
    expect(r.totalReliefs).toBe(SG_RELIEF_CAP);
    expect(r.capped).toBe(true);
  });

  it("uncapped reliefs pass through in full", () => {
    const r = totalReliefsSG({ age: 35, cpfEmployeeAnnual: 12000, otherReliefsAnnual: 4000 });
    expect(r.totalReliefs).toBe(17000);
    expect(r.capped).toBe(false);
  });

  it("non-residents get no personal reliefs", () => {
    const r = totalReliefsSG({ age: 35, cpfEmployeeAnnual: 12000, otherReliefsAnnual: 4000, resident: false });
    expect(r.totalReliefs).toBe(0);
  });
});

describe("CPF (CPF Board — 2026 contribution rate table)", () => {
  it("age bands: ≤55 20%/17%, 55–60 18%/16%, 60–65 12.5%/12.5%, 65–70 7.5%/9%, >70 5%/7.5%", () => {
    expect(cpfRates({ age: 55, cpfStatus: "full" })).toEqual({ employee: 0.2, employer: 0.17 });
    expect(cpfRates({ age: 56, cpfStatus: "full" })).toEqual({ employee: 0.18, employer: 0.16 });
    expect(cpfRates({ age: 60, cpfStatus: "full" })).toEqual({ employee: 0.18, employer: 0.16 });
    expect(cpfRates({ age: 61, cpfStatus: "full" })).toEqual({ employee: 0.125, employer: 0.125 });
    expect(cpfRates({ age: 66, cpfStatus: "full" })).toEqual({ employee: 0.075, employer: 0.09 });
    expect(cpfRates({ age: 71, cpfStatus: "full" })).toEqual({ employee: 0.05, employer: 0.075 });
  });

  it("PR graduated rates (≤55 only): Year 1 5%/4%, Year 2 15%/9%; exempt pays no CPF", () => {
    expect(cpfRates({ age: 35, cpfStatus: "pr-year1" })).toEqual({ employee: 0.05, employer: 0.04 });
    expect(cpfRates({ age: 35, cpfStatus: "pr-year2" })).toEqual({ employee: 0.15, employer: 0.09 });
    expect(cpfRates({ age: 35, cpfStatus: "exempt" })).toEqual({ employee: 0, employer: 0 });
    expect(() => cpfRates({ age: 60, cpfStatus: "pr-year1" })).toThrow(/only verified for age 55/);
  });

  it("Ordinary Wage ceiling $8,000/month: $9,000/month at 35 pays CPF on $96,000 only", () => {
    const c = cpfAnnual({ annualOrdinaryWages: 108000, age: 35, cpfStatus: "full" });
    expect(c.owSubject).toBe(96000);
    expect(c.employee).toBe(19200);
    expect(c.employer).toBe(16320);
    expect(c.cappedByAnnualLimit).toBe(false);
  });

  it("bonus is Additional Wages up to the $102,000 annual ceiling", () => {
    const c = cpfAnnual({ annualOrdinaryWages: 96000, annualBonus: 20000, age: 35, cpfStatus: "full" });
    expect(c.owSubject).toBe(96000);
    expect(c.awSubject).toBe(6000);
    expect(c.employee).toBe(20400); // 20% × $102,000
    expect(c.employer).toBe(17340); // 17% × $102,000
  });

  it("total CPF is capped at the $37,740 CPF Annual Limit", () => {
    expect(SG_CPF_ANNUAL_LIMIT).toBe(37740);
    expect(SG_CPF_OW_CEILING_MONTHLY).toBe(8000);
    expect(SG_CPF_ANNUAL_CEILING).toBe(102000);
    // At ≤55 the total rate is 37% and 37% × $102,000 = $37,740 exactly,
    // so the cap binds at the ceiling and never above it.
    const c = cpfAnnual({ annualOrdinaryWages: 120000, annualBonus: 50000, age: 35, cpfStatus: "full" });
    expect(c.employee + c.employer).toBeLessThanOrEqual(37740);
  });

  it("monthly wages of $750 or less throw (phased rates not modelled)", () => {
    expect(() => cpfAnnual({ annualOrdinaryWages: 9000, age: 35, cpfStatus: "full" })).toThrow(/\$750/);
  });
});

describe("worked example SG-1 (research §SG-7) — Citizen 35, $5,000/month", () => {
  it("tax $1,040/yr; in bank $4,000/month; net after CPF + tax $46,960/yr", () => {
    const cpf = cpfAnnual({ annualOrdinaryWages: 60000, age: 35, cpfStatus: "full" });
    expect(cpf.employee).toBe(12000);
    expect(cpf.employer).toBe(10200);
    const tax = incomeTaxAnnualSG({ assessableIncome: 60000, age: 35, cpfEmployeeAnnual: cpf.employee });
    expect(tax.reliefs.totalReliefs).toBe(13000); // EIR $1,000 + CPF $12,000
    expect(tax.chargeableIncome).toBe(47000);
    expect(tax.tax).toBe(1040);

    const r = calculatePaycheck(sgInput(60000, 35));
    expect(r.grossAnnual).toBe(60000);
    expect(r.annualFederalLiability).toBe(1040);
    expect(r.annualWithholding).toBe(0); // nothing is withheld in Singapore
    expect(r.cpfEmployeeAnnual).toBe(12000);
    expect(r.cpfEmployerAnnual).toBe(10200);
    expect(r.inBankPerPeriod).toBe(4000);
    close(r.taxSetAsidePerPeriod!, 86.67);
    expect(r.netAnnual).toBe(46960);
    close(r.netPerPeriod, 3913.33);
    expect(r.marginalRate).toBe(0.07);
  });
});

describe("worked example SG-2 (research §SG-7) — Citizen 58, $9,000/month", () => {
  it("tax $3,892.80/yr; in bank $7,560/month; net after CPF + tax $86,827.20/yr", () => {
    const cpf = cpfAnnual({ annualOrdinaryWages: 108000, age: 58, cpfStatus: "full" });
    expect(cpf.employee).toBe(17280); // 18% × $8,000 OW ceiling
    expect(cpf.employer).toBe(15360); // 16% × $8,000
    const tax = incomeTaxAnnualSG({ assessableIncome: 108000, age: 58, cpfEmployeeAnnual: cpf.employee });
    expect(tax.reliefs.earnedIncomeRelief).toBe(6000); // age 55–59
    expect(tax.chargeableIncome).toBe(84720);
    expect(tax.tax).toBe(3892.8);

    const r = calculatePaycheck(sgInput(108000, 58));
    expect(r.annualFederalLiability).toBe(3892.8);
    expect(r.cpfEmployeeAnnual).toBe(17280);
    expect(r.inBankPerPeriod).toBe(7560);
    close(r.taxSetAsidePerPeriod!, 324.4);
    expect(r.netAnnual).toBe(86827.2);
    close(r.netPerPeriod, 7235.6);
    expect(r.marginalRate).toBe(0.115);
  });
});

describe("IRAS official sample calculations (research §SG-7, SG-3)", () => {
  it("Mr Heng, 35, $50,000: chargeable $34,750 → tax $366.25 before the Parenthood Tax Rebate", () => {
    // Reliefs $15,000 (EIR $1,000 + QCR $4,000 + CPF $10,000) + $250
    // donations = $15,250 total deductions; chargeable $34,750.
    const tax = incomeTaxAnnualSG({
      assessableIncome: 50000,
      age: 35,
      cpfEmployeeAnnual: 10000,
      otherReliefsAnnual: 4250, // QCR $4,000 + donations $250
    });
    expect(tax.chargeableIncome).toBe(34750);
    expect(tax.tax).toBe(366.25);
  });

  it("Mr Fong, 64, $250,000: chargeable $234,100 → tax $27,629", () => {
    // Deductions $15,900 (reliefs $15,650 + donations $250): EIR $8,000
    // (60+) + other reliefs $7,900.
    const tax = incomeTaxAnnualSG({
      assessableIncome: 250000,
      age: 64,
      cpfEmployeeAnnual: 0, // pure tax-math check: CPF relief is folded into otherReliefs here
      otherReliefsAnnual: 7900,
    });
    expect(tax.chargeableIncome).toBe(234100);
    expect(tax.tax).toBe(27629);
  });

  it("Mr Gabriel, non-resident, $21,000: 15% flat $3,150 beats resident rates ($20)", () => {
    const tax = incomeTaxAnnualSG({ assessableIncome: 21000, age: 35, residency: "non-resident" });
    expect(tax.flatTax).toBe(3150);
    expect(tax.residentRatesTax).toBe(20);
    expect(tax.tax).toBe(3150);
  });

  it("Ms Burch, non-resident, director's fees $85,000: 24% → $20,400", () => {
    const tax = incomeTaxAnnualSG({ assessableIncome: 0, age: 35, residency: "non-resident", directorFeesAnnual: 85000 });
    expect(tax.directorFeesTax).toBe(20400);
    expect(tax.tax).toBe(20400);
  });

  it("non-resident comparison flips when the resident rates are higher: $500,000 → resident rates $84,150", () => {
    const tax = incomeTaxAnnualSG({ assessableIncome: 500000, age: 35, residency: "non-resident" });
    expect(tax.flatTax).toBe(75000);
    expect(tax.residentRatesTax).toBe(84150);
    expect(tax.tax).toBe(84150);
    // Marginal on the NEXT dollar above $500,000 is the 23% band.
    expect(tax.marginal).toBe(0.23);
  });
});

describe("overtime (MOM — Employment Act Part IV)", () => {
  it("MOM example: $2,600/month, 2h OT at 1.5× — hourly (12 × $2,600) ÷ (52 × 44) = $13.64, OT $40.92", () => {
    // MOM's published example rounds the hourly rate to $13.60
    // (OT $40.80). The exact formula gives $13.636… → $13.64, so
    // this engine's 2-hour figure is $0.12 higher than MOM's
    // rounded example. The difference is documented, not hidden.
    const ot = overtimePaySG({ monthlyBasicSalary: 2600, isWorkman: false, overtimeHours: 2 });
    expect(ot.covered).toBe(true);
    expect(ot.hourlyBasicRate).toBe(13.64);
    expect(ot.overtimePay).toBe(40.92);
    expect(ot.overtimePremium).toBe(13.64);
  });

  it("non-workman above $2,600/month is not covered — contractual, not statutory", () => {
    const ot = overtimePaySG({ monthlyBasicSalary: 3000, isWorkman: false, overtimeHours: 2 });
    expect(ot.covered).toBe(false);
    expect(ot.hourlyBasicRate).toBe(15.73); // (12 × 3000) ÷ (52 × 44), no $2,600 cap
  });

  it("workman at $4,000/month is covered (cap $4,500)", () => {
    const ot = overtimePaySG({ monthlyBasicSalary: 4000, isWorkman: true, overtimeHours: 4 });
    expect(ot.covered).toBe(true);
    expect(ot.hourlyBasicRate).toBe(20.98);
    expect(ot.overtimePay).toBe(125.88);
  });
});

describe("adapter guards", () => {
  it("throws without an age (age sets EIR and the CPF band)", () => {
    expect(() => calculatePaycheck({ ...sgInput(60000, 35), sgAge: undefined })).toThrow(/Age is required/);
  });

  it("throws for non-Singapore pay frequencies (semimonthly, biweekly, 4-weekly)", () => {
    expect(() => calculatePaycheck(sgInput(60000, 35, "semimonthly"))).toThrow(/not a Singapore pay frequency/);
    expect(() => calculatePaycheck(sgInput(60000, 35, "biweekly"))).toThrow(/not a Singapore pay frequency/);
  });

  it("throws for the wrong tax year (YA2026 only)", () => {
    expect(() => calculatePaycheck({ ...sgInput(60000, 35), taxYear: 2025 })).toThrow(/Year of Assessment 2026/);
  });

  it("CPF-exempt worker: no CPF, tax on chargeable after EIR only", () => {
    const r = calculatePaycheck(sgInput(60000, 35, "monthly", { sgCpfStatus: "exempt" }));
    expect(r.cpfEmployeeAnnual).toBe(0);
    expect(r.inBankPerPeriod).toBe(5000);
    // Chargeable $59,000 (EIR $1,000 only): tax $200 + $350 + 7% × $19,000 = $1,880.
    expect(r.annualFederalLiability).toBe(1880);
    expect(r.warnings.some((w) => w.includes("CPF is switched off"))).toBe(true);
  });

  it("bonus is taxed and attracts CPF only up to the $102,000 ceiling", () => {
    const r = calculatePaycheck(sgInput(96000, 35, "monthly", { sgBonusAnnual: 20000 }));
    expect(r.grossAnnual).toBe(116000);
    expect(r.cpfEmployeeAnnual).toBe(20400); // 20% × $102,000
    expect(r.warnings.some((w) => w.includes("Only $6,000 of your $20,000 bonus"))).toBe(true);
  });

  it("relief-cap warning fires when reliefs exceed $80,000", () => {
    // EIR $8,000 + CPF $12,000 + other $70,000 = $90,000 > $80,000 cap.
    const r = calculatePaycheck(sgInput(120000, 60, "monthly", { sgOtherReliefsAnnual: 70000 }));
    expect(r.warnings.some((w) => w.includes("exceed the $80,000 cap"))).toBe(true);
  });

  it("non-resident warning about the 60-day exemption is always shown", () => {
    const r = calculatePaycheck(sgInput(21000, 35, "monthly", { sgResidency: "non-resident" }));
    expect(r.annualFederalLiability).toBe(3150);
    expect(r.warnings.some((w) => w.includes("60 days"))).toBe(true);
  });

  it("director's fees entered for a resident throw (they are employment income for residents)", () => {
    expect(() => calculatePaycheck(sgInput(60000, 35, "monthly", { sgDirectorFeesAnnual: 10000 }))).toThrow(/only for non-residents/);
  });
});
