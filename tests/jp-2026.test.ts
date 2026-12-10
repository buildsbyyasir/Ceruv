import { describe, expect, it } from "vitest";
import { calculatePaycheck, type PaycheckInput } from "../src/lib/tax/engine";
import {
  adjustmentDeductionAnnual,
  basicDeductionAnnual,
  employmentIncomeDeductionAnnual,
  incomeTaxAnnualJP,
  nonResidentTaxAnnualJP,
  overtimePayJP,
  residentTaxAnnualJP,
  socialInsuranceAnnualJP,
} from "../src/lib/tax/jp-2026";

const base: PaycheckInput = {
  countryCode: "JP",
  taxYear: 2026,
  filingStatus: "single",
  annualGross: 5000000,
  frequency: "monthly",
};

describe("JP-1 — ¥5,000,000, Tokyo, single, under 40 (research worked example)", () => {
  const r = calculatePaycheck(base);
  it("take-home is ¥3,932,376/yr (¥327,698/mo)", () => {
    expect(r.netAnnual).toBe(3932376);
    expect(r.netPerPeriod).toBe(327698);
  });
  it("social insurance is ¥734,500/yr (health ¥246,250 + child levy ¥5,750 + pension ¥457,500 + EI ¥25,000)", () => {
    expect(r.jpSiAnnual).toBe(734500);
    expect(r.jpSiHealthAnnual).toBe(246250);
    expect(r.jpSiChildLevyAnnual).toBe(5750);
    expect(r.jpSiPensionAnnual).toBe(457500);
    expect(r.jpSiEmploymentAnnual).toBe(25000);
    expect(r.jpSiCareAnnual).toBe(0);
  });
  it("employment income ¥3,560,000, basic deduction ¥1,040,000, taxable ¥1,785,000", () => {
    expect(r.jpEmploymentIncomeAnnual).toBe(3560000);
    expect(r.jpTaxableAnnual).toBe(1785000);
  });
  it("national income tax ¥91,124 (tax ¥89,250 + surtax ¥1,874)", () => {
    expect(r.jpIncomeTaxAnnual).toBe(89250);
    expect(r.jpSurtaxAnnual).toBe(1874);
    expect(r.annualFederalLiability).toBe(91124);
  });
  it("resident tax ¥242,000 (10% of ¥2,395,000 − ¥2,500 adjustment + ¥5,000 per-capita)", () => {
    expect(r.jpResidentBaseAnnual).toBe(2395000);
    expect(r.jpAdjustmentAnnual).toBe(2500);
    expect(r.jpResidentTaxAnnual).toBe(242000);
  });
  it("marginal rate is 5%, effective rate is (91,124 + 242,000) / 5,000,000", () => {
    expect(r.marginalRate).toBe(0.05);
    expect(r.effectiveRate).toBeCloseTo(0.0666, 4);
  });
});

describe("JP-2 — ¥4,000,000, Tokyo, single, under 40 (research worked example)", () => {
  const r = calculatePaycheck({ ...base, annualGross: 4000000 });
  it("take-home is ¥3,177,911/yr (¥264,825.92/mo — the research file's '¥264,826' is rounded)", () => {
    expect(r.netAnnual).toBe(3177911);
    expect(r.netPerPeriod).toBe(264825.92);
  });
  it("social insurance is ¥587,600/yr", () => {
    expect(r.jpSiAnnual).toBe(587600);
    expect(r.jpSiHealthAnnual).toBe(197000);
    expect(r.jpSiChildLevyAnnual).toBe(4600);
    expect(r.jpSiPensionAnnual).toBe(366000);
    expect(r.jpSiEmploymentAnnual).toBe(20000);
  });
  it("national income tax ¥57,789 (tax ¥56,600 + surtax ¥1,189)", () => {
    expect(r.jpIncomeTaxAnnual).toBe(56600);
    expect(r.jpSurtaxAnnual).toBe(1189);
    expect(r.annualFederalLiability).toBe(57789);
  });
  it("resident tax ¥176,700 (10% of ¥1,742,000 − ¥2,500 + ¥5,000)", () => {
    expect(r.jpResidentBaseAnnual).toBe(1742000);
    expect(r.jpAdjustmentAnnual).toBe(2500);
    expect(r.jpResidentTaxAnnual).toBe(176700);
  });
});

describe("employment income deduction (NTA No.1410, 2026)", () => {
  it("minimum ¥740,000 at salary ≤ ¥2,200,000", () => {
    expect(employmentIncomeDeductionAnnual(1780000)).toBe(740000);
    expect(employmentIncomeDeductionAnnual(2200000)).toBe(740000);
  });
  it("30% + ¥80,000 in the ¥2.2M–¥3.6M band", () => {
    expect(employmentIncomeDeductionAnnual(3000000)).toBe(980000);
  });
  it("20% + ¥440,000 in the ¥3.6M–¥6.6M band (¥5M → ¥1,440,000)", () => {
    expect(employmentIncomeDeductionAnnual(5000000)).toBe(1440000);
  });
  it("10% + ¥1,100,000 in the ¥6.6M–¥8.5M band", () => {
    expect(employmentIncomeDeductionAnnual(7000000)).toBe(1800000);
  });
  it("capped at ¥1,950,000 above ¥8,500,000", () => {
    expect(employmentIncomeDeductionAnnual(10000000)).toBe(1950000);
    expect(employmentIncomeDeductionAnnual(20000000)).toBe(1950000);
  });
});

describe("basic deduction (NTA No.1199, 2026–27)", () => {
  it("¥1,040,000 at total income ≤ ¥4,890,000", () => {
    expect(basicDeductionAnnual(3560000)).toBe(1040000);
    expect(basicDeductionAnnual(4890000)).toBe(1040000);
  });
  it("¥670,000 to ¥6,550,000, ¥620,000 to ¥23,500,000", () => {
    expect(basicDeductionAnnual(5000000)).toBe(670000);
    expect(basicDeductionAnnual(6550000)).toBe(670000);
    expect(basicDeductionAnnual(10000000)).toBe(620000);
  });
  it("phases down to ¥0 above ¥25,000,000", () => {
    expect(basicDeductionAnnual(24000000)).toBe(480000);
    expect(basicDeductionAnnual(24500000)).toBe(320000);
    expect(basicDeductionAnnual(25000000)).toBe(160000);
    expect(basicDeductionAnnual(25000001)).toBe(0);
  });
  it("non-residents get the base only (max ¥620,000, no add-on)", () => {
    expect(basicDeductionAnnual(3560000, false)).toBe(620000);
  });
});

describe("national income tax — NTA No.2260 table + 2.1% surtax", () => {
  it("NTA's own example: taxable ¥7,000,000 → tax ¥974,000, surtax ¥20,454", () => {
    // Gross ¥12,000,000 → employment income ¥10,050,000 (deduction capped at ¥1,950,000);
    // basic deduction ¥620,000; with SI ¥2,430,000 the taxable income is exactly ¥7,000,000.
    const r = incomeTaxAnnualJP({ gross: 12000000, siAnnual: 2430000 });
    expect(r.taxableIncome).toBe(7000000);
    expect(r.tax).toBe(974000);
    expect(r.surtax).toBe(20454);
    expect(r.totalTax).toBe(994454);
  });
  it("no-tax threshold: salary ¥1,780,000 pays ¥0 national tax", () => {
    const r = incomeTaxAnnualJP({ gross: 1780000, siAnnual: 261482 });
    expect(r.totalTax).toBe(0);
    expect(r.taxableIncome).toBe(0);
  });
  it("taxable income is rounded DOWN to the nearest ¥1,000", () => {
    const r = incomeTaxAnnualJP({ gross: 5000000, siAnnual: 734500 });
    expect(r.taxableIncome).toBe(1785000);
  });
  it("20% bracket: ¥10,000,000 salary", () => {
    const r = incomeTaxAnnualJP({ gross: 10000000, siAnnual: 1469000 });
    // Employment income 10,000,000 − 1,950,000 = 8,050,000; basic ¥620,000 (total income > ¥6.55M);
    // taxable = 8,050,000 − 1,469,000 − 620,000 = 5,961,000; tax = 20% × 5,961,000 − 427,500 = 764,700; surtax 16,059.
    expect(r.employmentIncome).toBe(8050000);
    expect(r.basicDeduction).toBe(620000);
    expect(r.taxableIncome).toBe(5961000);
    expect(r.tax).toBe(764700);
    expect(r.surtax).toBe(16059);
    expect(r.totalTax).toBe(780759);
    expect(r.marginal).toBe(0.2);
  });
  it("45% bracket: ¥50,000,000 salary", () => {
    const r = incomeTaxAnnualJP({ gross: 50000000, siAnnual: 7345000 });
    expect(r.marginal).toBe(0.45);
    expect(r.totalTax).toBeGreaterThan(0);
  });
});

describe("resident tax — 10% + adjustment deduction + ¥5,000 per-capita", () => {
  it("adjustment is ¥2,500 for a single person at almost any salary", () => {
    expect(adjustmentDeductionAnnual(2395000, 3560000)).toBe(2500);
    expect(adjustmentDeductionAnnual(1742000, 2760000)).toBe(2500);
  });
  it("adjustment is 5% of the base when the base is under ¥50,000", () => {
    expect(adjustmentDeductionAnnual(30000, 100000)).toBe(1500);
  });
  it("adjustment is ¥0 when total income exceeds ¥25,000,000", () => {
    expect(adjustmentDeductionAnnual(20000000, 26000000)).toBe(0);
  });
  it("first-year employee pays ¥0 resident tax", () => {
    const r = calculatePaycheck({ ...base, jpFirstYear: true });
    expect(r.jpResidentTaxAnnual).toBe(0);
    expect(r.netAnnual).toBe(3932376 + 242000);
  });
  it("resident tax uses the ¥430,000 resident basic deduction, not the ¥1,040,000 national one", () => {
    const r = residentTaxAnnualJP({ employmentIncome: 3560000, siAnnual: 734500, totalIncome: 3560000 });
    expect(r.base).toBe(2395000);
    expect(r.incomePortion).toBe(239500);
    expect(r.total).toBe(242000);
  });
});

describe("social insurance — Tokyo, Kyōkai Kenpo, FY2026", () => {
  it("under-40 total is 14.69% of pay (4.925% + 0.115% + 9.15% + 0.5%)", () => {
    const si = socialInsuranceAnnualJP({ monthlySalary: 416667, age: 30, eiWagesAnnual: 5000000 });
    expect(si.totalAnnual).toBe(734500);
  });
  it("ages 40–64 add care insurance 0.81% (total 15.50%)", () => {
    const si = socialInsuranceAnnualJP({ monthlySalary: 416667, age: 45, eiWagesAnnual: 5000000 });
    expect(si.careAnnual).toBe(40500);
    expect(si.totalAnnual).toBe(775000);
  });
  it("age 65+ pays no care insurance from salary", () => {
    const si = socialInsuranceAnnualJP({ monthlySalary: 416667, age: 67, eiWagesAnnual: 5000000 });
    expect(si.careAnnual).toBe(0);
  });
  it("age 70+ pays no employees' pension", () => {
    const si = socialInsuranceAnnualJP({ monthlySalary: 416667, age: 71, eiWagesAnnual: 5000000 });
    expect(si.pensionAnnual).toBe(0);
  });
  it("pension SMR cap ¥650,000/month binds above it", () => {
    const si = socialInsuranceAnnualJP({ monthlySalary: 1000000, age: 30, eiWagesAnnual: 12000000 });
    expect(si.pensionAnnual).toBe(713700); // 650,000 × 9.15% × 12
  });
  it("health SMR cap ¥1,390,000/month binds above it", () => {
    const si = socialInsuranceAnnualJP({ monthlySalary: 1500000, age: 30, eiWagesAnnual: 18000000 });
    expect(si.healthAnnual).toBe(821490); // 1,390,000 × 4.925% × 12 = 68,457.5 × 12
  });
  it("bonus: pension capped at ¥1,500,000 per payment, health at ¥5,730,000/year", () => {
    const si = socialInsuranceAnnualJP({ monthlySalary: 416667, bonusAnnual: 6000000, bonusPayments: 2, age: 30, eiWagesAnnual: 11000000 });
    expect(si.pensionAnnual).toBe(457500 + 274500); // salary 457,500 + min(6,000,000, 3,000,000) × 9.15%
    expect(si.healthAnnual).toBe(246250 + 282203); // salary 246,250 + min(6,000,000, 5,730,000) × 4.925% = 246,250 + 282,202.5 → 282,203
  });
  it("prefecture rates differ: Niigata (9.21%) is cheaper than Saga (10.55%)", () => {
    const niigata = calculatePaycheck({ ...base, jpPrefecture: "niigata" });
    const saga = calculatePaycheck({ ...base, jpPrefecture: "saga" });
    expect(niigata.jpSiHealthAnnual).toBe(230250);
    expect(saga.jpSiHealthAnnual).toBe(263750);
    expect(saga.netAnnual).toBeLessThan(niigata.netAnnual);
  });
  it("custom prefecture rate requires a rate", () => {
    expect(() => calculatePaycheck({ ...base, jpPrefecture: "other" })).toThrow(/Kyōkai Kenpo health insurance rate/);
    const r = calculatePaycheck({ ...base, jpPrefecture: "other", jpCustomHealthRatePercent: 10.0 });
    expect(r.jpSiHealthAnnual).toBe(250000);
  });
  it("employer pays roughly the same SI again on top of pay", () => {
    const si = socialInsuranceAnnualJP({ monthlySalary: 416667, age: 30, eiWagesAnnual: 5000000 });
    expect(si.employerAnnual).toBeGreaterThan(si.totalAnnual);
    expect(si.employerChildRearingAnnual).toBe(18000); // 0.36% of ¥5,000,000
  });
});

describe("non-resident — flat 20.42% (NTA No.12006)", () => {
  it("¥5,000,000 salary: tax ¥1,021,000, no resident tax, SI still applies", () => {
    const r = calculatePaycheck({ ...base, jpResident: false });
    expect(r.jpNonResident).toBe(true);
    expect(r.jpIncomeTaxAnnual).toBe(1021000);
    expect(r.jpSurtaxAnnual).toBe(0);
    expect(r.jpResidentTaxAnnual).toBe(0);
    expect(r.jpSiAnnual).toBe(734500);
    expect(r.netAnnual).toBe(5000000 - 1021000 - 734500);
  });
  it("20.42% is 20% + the 2.1% surtax", () => {
    expect(nonResidentTaxAnnualJP(1000000)).toBe(204200);
  });
});

describe("overtime — Labour Standards Act banded premiums", () => {
  it("OT up to 60 h/month at +25%", () => {
    const ot = overtimePayJP({ hourlyRate: 3000, otHoursMonthly: 20 });
    expect(ot.overtimePayAnnual).toBe(900000); // 3,000 × 1.25 × 20 × 12
    expect(ot.overtimePremiumAnnual).toBe(180000);
  });
  it("OT beyond 60 h/month at +50%", () => {
    const ot = overtimePayJP({ hourlyRate: 3000, otHoursMonthly: 60, otOver60HoursMonthly: 10 });
    expect(ot.overtimePayAnnual).toBe(3240000); // (3,000 × 1.25 × 60 + 3,000 × 1.5 × 10) × 12
    expect(ot.overtimePremiumAnnual).toBe(720000); // (3,000 × 0.25 × 60 + 3,000 × 0.5 × 10) × 12
  });
  it("rest-day work at +35%, night work at +25% (stacks)", () => {
    const ot = overtimePayJP({ hourlyRate: 3000, restDayHoursMonthly: 8, nightHoursMonthly: 8 });
    expect(ot.overtimePayAnnual).toBe(748800); // (3,000 × 1.35 × 8 + 3,000 × 1.25 × 8) × 12
  });
  it("overtime pay is added to the gross and taxed", () => {
    const r = calculatePaycheck({
      ...base,
      jpOtHoursMonthly: 20,
      jpOtHourlyRate: 3000,
    });
    expect(r.jpOtPayAnnual).toBe(900000);
    expect(r.grossAnnual).toBe(5900000);
    expect(r.netAnnual).toBeGreaterThan(3932376);
  });
  it("overtime without an hourly rate throws", () => {
    expect(() => calculatePaycheck({ ...base, jpOtHoursMonthly: 10 })).toThrow(/hourly rate/);
  });
  it("overtime over the caps is warned, not refused", () => {
    const r = calculatePaycheck({ ...base, jpOtHoursMonthly: 50, jpOtHourlyRate: 3000, jpArticle36: false });
    expect(r.warnings.some((w) => w.includes("Article 36"))).toBe(true);
    expect(r.warnings.some((w) => w.includes("45 h/month"))).toBe(true);
  });
});

describe("frequencies, bonus and guards", () => {
  it("bonus is included in the gross and taxed, with SI caps", () => {
    const r = calculatePaycheck({ ...base, jpBonusAnnual: 1000000, jpBonusPayments: 2 });
    expect(r.jpBonusAnnual).toBe(1000000);
    expect(r.grossAnnual).toBe(6000000);
    expect(r.jpSiPensionAnnual).toBe(457500 + 91500); // salary 457,500 + bonus 1,000,000 × 9.15%
  });
  it("monthly is the default; weekly and fortnightly divide the annual figures", () => {
    const weekly = calculatePaycheck({ ...base, frequency: "weekly" });
    expect(weekly.periodsPerYear).toBe(52);
    expect(weekly.netPerPeriod).toBe(75622.62); // 3,932,376 ÷ 52 = 75,622.615…
  });
  it("wrong tax year and bad frequency throw", () => {
    expect(() => calculatePaycheck({ ...base, taxYear: 2027 })).toThrow(/2026/);
    expect(() => calculatePaycheck({ ...base, frequency: "semimonthly" })).toThrow(/not a Japan pay frequency/);
  });
  it("negative gross throws", () => {
    expect(() => calculatePaycheck({ ...base, annualGross: -1 })).toThrow(/non-negative/);
  });
});
