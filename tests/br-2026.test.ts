import { describe, expect, it } from "vitest";
import { calculatePaycheck, type PaycheckInput } from "../src/lib/tax/engine";
import {
  BR_INSS_MAX_MONTHLY,
  brHourlyDivisor,
  inssMonthly,
  irrfMonthly,
  irrfReductionMonthly,
  overtimePayBR,
} from "../src/lib/tax/br-2026";

const base: PaycheckInput = {
  countryCode: "BR",
  taxYear: 2026,
  filingStatus: "single",
  annualGross: 48000, // R$ 4,000/month
  frequency: "monthly",
};

describe("BR-1 — R$ 4,000/month, 0 dependants (research worked example)", () => {
  const r = calculatePaycheck(base);
  it("net is R$ 3,631.40/month (INSS R$ 368.60, IRRF R$ 0 — reduction zeroes it)", () => {
    expect(r.netPerPeriod).toBe(3631.4);
    expect(r.grossPerPeriod).toBe(4000);
  });
  it("INSS is R$ 368.60 (121.58 + 115.37 + 131.66, progressive)", () => {
    expect(r.brInssAnnual).toBe(4971.38); // 11 × 368.60 + vacation 548.18 + 13th 368.60
  });
  it("IRRF is R$ 0/month: base R$ 3,392.80 (simplified R$ 607.20 wins over INSS R$ 368.60), tax R$ 114.76, reduction R$ 114.76", () => {
    const m = irrfMonthly({ grossMonthly: 4000, inssMonthly: 368.6 });
    expect(m.deductionKind).toBe("simplified");
    expect(m.deductionUsed).toBe(607.2);
    expect(m.base).toBe(3392.8);
    expect(m.taxBeforeReduction).toBe(114.76);
    expect(m.reduction).toBe(114.76);
    expect(m.tax).toBe(0);
    expect(r.brIrrfAnnual).toBe(122.45); // vacation month only (R$ 122.45)
  });
  it("annual view is 11 monthly nets + vacation net + 13th net (never 12 × monthly)", () => {
    expect(r.grossAnnual).toBe(53333.33); // 11 × 4,000 + 5,333.33 + 4,000
    expect(r.netAnnual).toBe(48239.5); // 11 × 3,631.40 + 4,662.70 + 3,631.40
    expect(r.brVacationGrossAnnual).toBe(5333.33);
    expect(r.brVacationNetAnnual).toBe(4662.7);
    expect(r.brThirteenthGrossAnnual).toBe(4000);
    expect(r.brThirteenthNetAnnual).toBe(3631.4);
    expect(r.brThirteenthFirstInstalment).toBe(2000);
    expect(r.brThirteenthSecondInstalment).toBe(1631.4);
  });
  it("FGTS is 8% of the annual gross, employer-only (R$ 4,266.67)", () => {
    expect(r.brFgtsAnnual).toBe(4266.67);
  });
  it("marginal IRRF rate is 15%, effective rate (INSS + IRRF) ÷ gross", () => {
    expect(r.marginalRate).toBe(0.15);
    expect(r.effectiveRate).toBeCloseTo((4971.38 + 122.45) / 53333.33, 4);
  });
});

describe("BR-2 — R$ 6,000/month, 0 dependants (research worked example)", () => {
  const r = calculatePaycheck({ ...base, annualGross: 72000 });
  it("net is R$ 4,973.39/month (INSS R$ 641.51, IRRF R$ 385.10)", () => {
    expect(r.netPerPeriod).toBe(4973.39);
    expect(r.grossPerPeriod).toBe(6000);
  });
  it("IRRF: base R$ 5,358.49 (legal deductions R$ 641.51 win), tax R$ 564.85, reduction R$ 179.75 on the GROSS salary", () => {
    const m = irrfMonthly({ grossMonthly: 6000, inssMonthly: 641.51 });
    expect(m.deductionKind).toBe("legal");
    expect(m.base).toBe(5358.49);
    expect(m.rate).toBe(0.275);
    expect(m.taxBeforeReduction).toBe(564.85);
    expect(m.reduction).toBe(179.75);
    expect(m.tax).toBe(385.1);
  });
  it("net 13th is the same R$ 4,973.39 (1st instalment R$ 3,000, 2nd R$ 1,973.39)", () => {
    expect(r.brThirteenthGrossAnnual).toBe(6000);
    expect(r.brThirteenthNetAnnual).toBe(4973.39);
    expect(r.brThirteenthFirstInstalment).toBe(3000);
    expect(r.brThirteenthSecondInstalment).toBe(1973.39);
  });
  it("annual view: gross R$ 80,000, net R$ 65,721.32, FGTS R$ 6,400", () => {
    expect(r.grossAnnual).toBe(80000); // 11 × 6,000 + 8,000 + 6,000
    expect(r.netAnnual).toBe(65721.32); // 11 × 4,973.39 + 6,040.64 + 4,973.39
    expect(r.brVacationGrossAnnual).toBe(8000);
    expect(r.brVacationNetAnnual).toBe(6040.64);
    expect(r.brInssAnnual).toBe(8619.63);
    expect(r.brIrrfAnnual).toBe(5659.05);
    expect(r.brIrrfReductionAnnual).toBe(2157);
    expect(r.brFgtsAnnual).toBe(6400);
  });
});

describe("INSS — progressive brackets and the R$ 988.09 ceiling", () => {
  it("R$ 1,621.00 (minimum wage) → 7.5% = R$ 121.58", () => {
    expect(inssMonthly(1621)).toBe(121.58);
  });
  it("R$ 2,902.84 (top of the 9% band) → R$ 236.94 (121.575 + 115.3656 = 236.9406; the official shortcut 9% − R$ 24.32 gives the same R$ 236.94)", () => {
    expect(inssMonthly(2902.84)).toBe(236.94);
  });
  it("R$ 4,354.27 (top of the 12% band) → R$ 411.11 (official shortcut 12% − R$ 111.40 gives the same R$ 411.11)", () => {
    expect(inssMonthly(4354.27)).toBe(411.11);
  });
  it("ceiling R$ 8,475.55 → R$ 988.09 (slices summed unrounded, rounded once — rounding each slice first gives R$ 988.10)", () => {
    expect(inssMonthly(8475.55)).toBe(BR_INSS_MAX_MONTHLY);
    expect(inssMonthly(8475.55)).toBe(988.09);
  });
  it("above the ceiling the contribution is flat at R$ 988.09", () => {
    expect(inssMonthly(10000)).toBe(988.09);
    expect(inssMonthly(50000)).toBe(988.09);
  });
  it("R$ 10,000/month: INSS R$ 988.09, IRRF R$ 1,569.55, net R$ 7,442.36", () => {
    const r = calculatePaycheck({ ...base, annualGross: 120000 });
    expect(r.netPerPeriod).toBe(7442.36);
    expect(r.brInssAnnual).toBe(11 * 988.09 + 988.09 + 988.09); // vacation + 13th also at the ceiling
  });
});

describe("Lei 15.270/2025 reduction — computed on the GROSS salary (Receita's own examples)", () => {
  it("gross R$ 5,000: tax R$ 312.89 is zeroed exactly (Receita Ex. 3)", () => {
    const m = irrfMonthly({ grossMonthly: 5000, inssMonthly: 501.51 });
    expect(m.taxBeforeReduction).toBe(312.89);
    expect(m.reduction).toBe(312.89);
    expect(m.tax).toBe(0);
    expect(calculatePaycheck({ ...base, annualGross: 60000 }).netPerPeriod).toBe(4498.49);
  });
  it("gross R$ 5,000.01: reduction is still R$ 312.89 (the taper is continuous)", () => {
    expect(irrfReductionMonthly(5000.01, 400)).toBe(312.89);
  });
  it("gross R$ 6,000: reduction R$ 179.75 = 978.62 − 0.133145 × 6,000 (Receita Ex. 4 — on the salary, not the R$ 5,350.40 base)", () => {
    expect(irrfReductionMonthly(6000, 564.85)).toBe(179.75);
    // On the base it would be R$ 266.37 — the wrong figure the research file flagged.
    expect(irrfReductionMonthly(5350.4, 564.85)).not.toBe(179.75);
  });
  it("gross R$ 7,349: reduction R$ 0.14; gross R$ 7,350: R$ 0 (taper ends)", () => {
    expect(irrfReductionMonthly(7349, 100)).toBe(0.14);
    expect(irrfReductionMonthly(7350, 100)).toBe(0);
  });
  it("gross R$ 7,607.20: no reduction (Receita Ex. 5 — above R$ 7,350, the salary value is used, not the R$ 7,000 base)", () => {
    expect(irrfReductionMonthly(7607.2, 1016.27)).toBe(0);
  });
  it("reduction never exceeds the tax due", () => {
    expect(irrfReductionMonthly(4000, 50)).toBe(50);
    expect(irrfReductionMonthly(4000, 0)).toBe(0);
  });
});

describe("Dependants and alimony — legal deductions vs the R$ 607.20 simplified discount", () => {
  it("R$ 6,000 with 2 dependants: legal R$ 1,020.69 wins, base R$ 4,979.31, IRRF R$ 280.83, net R$ 5,077.66", () => {
    const r = calculatePaycheck({ ...base, annualGross: 72000, brDependants: 2 });
    expect(r.netPerPeriod).toBe(5077.66);
    const m = irrfMonthly({ grossMonthly: 6000, inssMonthly: 641.51, dependants: 2 });
    expect(m.deductionKind).toBe("legal");
    expect(m.base).toBe(4979.31);
    expect(m.tax).toBe(280.83);
  });
  it("1 dependant at R$ 4,000: legal R$ 558.19 still loses to the simplified R$ 607.20", () => {
    const m = irrfMonthly({ grossMonthly: 4000, inssMonthly: 368.6, dependants: 1 });
    expect(m.deductionKind).toBe("simplified");
    expect(m.base).toBe(3392.8);
  });
  it("alimony counts in the legal deductions: R$ 6,000 + R$ 500 alimony → base R$ 4,858.49", () => {
    const m = irrfMonthly({ grossMonthly: 6000, inssMonthly: 641.51, alimonyMonthly: 500 });
    expect(m.deductionKind).toBe("legal");
    expect(m.legalDeductions).toBe(1141.51);
    expect(m.base).toBe(4858.49);
  });
});

describe("13th salary — proportional and separate taxation", () => {
  it("6 months worked at R$ 6,000: 13th gross R$ 3,000, INSS R$ 248.60, IRRF R$ 0, net R$ 2,751.40 (instalments R$ 1,500 + R$ 1,251.40)", () => {
    const r = calculatePaycheck({ ...base, annualGross: 72000, brMonthsWorked: 6 });
    expect(r.brThirteenthGrossAnnual).toBe(3000);
    expect(r.brThirteenthNetAnnual).toBe(2751.4);
    expect(r.brThirteenthFirstInstalment).toBe(1500);
    expect(r.brThirteenthSecondInstalment).toBe(1251.4);
    expect(r.warnings.some((w) => w.includes("proportional"))).toBe(true);
  });
  it("13th toggle off: annual view is 12 monthly nets only", () => {
    const r = calculatePaycheck({ ...base, annualGross: 72000, brInclude13th: false, brIncludeVacation: false });
    expect(r.grossAnnual).toBe(72000);
    expect(r.netAnnual).toBe(59680.68); // 12 × 4,973.39 (rounded once — 12 * 4973.39 in binary floating-point is 59680.68000000001)
    expect(r.brThirteenthNetAnnual).toBe(0);
  });
});

describe("Overtime — hourly = salary ÷ divisor, +50% / double / night 1.7×, DSR reflex", () => {
  it("divisor is 220 Jan–Nov 2026 and 210 in December 2026 (EC 141/2026)", () => {
    expect(brHourlyDivisor(1)).toBe(220);
    expect(brHourlyDivisor(11)).toBe(220);
    expect(brHourlyDivisor(12)).toBe(210);
  });
  it("R$ 4,000 salary, 10 OT hours at +50%: hourly R$ 18.18, OT R$ 272.70, DSR R$ 41.95, total R$ 314.65", () => {
    const ot = overtimePayBR({ monthlySalary: 4000, month: 1, otHoursMonthly: 10 });
    expect(ot.hourlyRate).toBe(18.18);
    expect(ot.divisor).toBe(220);
    expect(ot.otPayMonthly).toBe(272.7);
    expect(ot.dsrMonthly).toBe(41.95);
    expect(ot.totalMonthly).toBe(314.65);
    expect(ot.premiumMonthly).toBe(132.85);
  });
  it("Sundays/holidays pay double: 4 h at R$ 4,000 → R$ 145.44", () => {
    const ot = overtimePayBR({ monthlySalary: 4000, month: 1, sundayHoursMonthly: 4, includeDsr: false });
    expect(ot.totalMonthly).toBe(145.44);
  });
  it("night overtime stacks: 5 h at ×1.7 → R$ 154.53", () => {
    const ot = overtimePayBR({ monthlySalary: 4000, month: 1, nightOtHoursMonthly: 5, includeDsr: false });
    expect(ot.totalMonthly).toBe(154.53);
  });
  it("December: hourly R$ 19.05 (÷ 210), and the result warns December is transitional", () => {
    const ot = overtimePayBR({ monthlySalary: 4000, month: 12, otHoursMonthly: 10, includeDsr: false });
    expect(ot.hourlyRate).toBe(19.05);
    expect(ot.divisor).toBe(210);
    const r = calculatePaycheck({ ...base, brOtHoursMonthly: 10, brOtMonth: 12 });
    expect(r.warnings.some((w) => w.includes("December 2026 overtime"))).toBe(true);
  });
  it("adapter: R$ 4,000 + 10 OT hours → monthly gross R$ 4,314.65, IRRF R$ 0 (reduction zeroes R$ 161.96), net R$ 3,908.29", () => {
    const r = calculatePaycheck({ ...base, brOtHoursMonthly: 10, brOtMonth: 1 });
    expect(r.grossPerPeriod).toBe(4314.65);
    expect(r.netPerPeriod).toBe(3908.29);
    expect(r.brOtPayAnnual).toBe(3461.15); // 11 × 314.65 (rounded once — 11 * 314.65 in binary floating-point is 3461.1499999999996)
  });
  it("more than 52 OT hours/month warns about the 2 h/day cap", () => {
    const r = calculatePaycheck({ ...base, brOtHoursMonthly: 60 });
    expect(r.warnings.some((w) => w.includes("2 extra hours/day"))).toBe(true);
  });
});

describe("Guards and warnings", () => {
  it("only monthly pay is accepted — CLT pay is monthly (art. 459)", () => {
    expect(() => calculatePaycheck({ ...base, frequency: "weekly" })).toThrow(/not a Brazil pay frequency/);
    expect(() => calculatePaycheck({ ...base, frequency: "fortnightly" })).toThrow(/not a Brazil pay frequency/);
  });
  it("wrong tax year throws", () => {
    expect(() => calculatePaycheck({ ...base, taxYear: 2025 })).toThrow(/2026 only/);
  });
  it("salary below the R$ 1,621 minimum wage warns", () => {
    const r = calculatePaycheck({ ...base, annualGross: 18000 });
    expect(r.warnings.some((w) => w.includes("minimum wage"))).toBe(true);
    expect(calculatePaycheck(base).warnings.some((w) => w.includes("minimum wage"))).toBe(false);
  });
  it("regional floor entered and breached warns", () => {
    const r = calculatePaycheck({ ...base, brRegionalFloorMonthly: 4500 });
    expect(r.warnings.some((w) => w.includes("regional floor"))).toBe(true);
  });
  it("annual income above R$ 600,000 warns about the high-income surcharge (not modelled)", () => {
    const r = calculatePaycheck({ ...base, annualGross: 600000 });
    expect(r.warnings.some((w) => w.includes("600,000"))).toBe(true);
  });
  it("Mexico is a separate adapter (implemented) — $4,000/month gives the Mexican net, not the Brazilian one", () => {
    const r = calculatePaycheck({ ...base, countryCode: "MX" });
    expect(r.country).toBe("MX");
    expect(r.datasetVersion).toBe("mx-2026.1");
    expect(r.netPerPeriod).toBe(3898.99); // ISR $218.17 fully covered by the $535.65 subsidio, IMSS $101.01
  });
});
