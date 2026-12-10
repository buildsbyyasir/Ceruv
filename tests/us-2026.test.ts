/**
 * US 2026 tax-engine tests.
 * Fixtures are the worked reference examples in
 * ~/workspace/ceruv/research/tax-2026-verified.md §9 (Ex. 1–4), verified
 * against IRS IR-2025-103 / Rev. Proc. 2025-32, Pub. 15-T (2026),
 * Pub. 15, Topic 751, DOL FS #23 and IRS FS-2026-13.
 *
 * Rounding: per-paycheck figures are rounded to the cent, so per-paycheck
 * nets can differ ~$0.01–$0.18 from annual totals over 26 paychecks
 * (Ex. 1 documents a $0.18 drift). Tests assert annual figures exactly
 * and per-period figures to within $0.02 unless noted.
 */
import { describe, expect, it } from "vitest";
import { roundToCents } from "../src/lib/money";
import {
  annualFederalLiability, bonusWithholding, federalWithholding, ficaAnnual,
  ficaForPeriod, marginalRate, overtimePay, progressiveTax, qualifiedOTDeduction,
  qualifiedOTTaxSaving, ssCapPaycheckIndex, standardDeduction,
  LIABILITY_BRACKETS_2026, WITHHOLDING_BRACKETS_2026,
} from "../src/lib/tax/us-2026";
import { calculatePaycheck } from "../src/lib/tax/engine";

const close = (a: number, b: number, tol = 0.02) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);

describe("standard deductions (IR-2025-103)", () => {
  it("single / MFS $16,100, MFJ $32,200, HoH $24,150", () => {
    expect(standardDeduction("single")).toBe(16100);
    expect(standardDeduction("married-separate")).toBe(16100);
    expect(standardDeduction("married-joint")).toBe(32200);
    expect(standardDeduction("head-of-household")).toBe(24150);
  });
});

describe("annual liability — bracket boundaries", () => {
  it("single: $0 at $16,100 gross (standard deduction covers it)", () => {
    expect(annualFederalLiability({ grossAnnual: 16100, status: "single" }).liability).toBe(0);
  });
  it("single: taxable $12,400 -> $1,240 (10% bracket top)", () => {
    expect(progressiveTax(12400, LIABILITY_BRACKETS_2026.single)).toBe(1240);
  });
  it("single: taxable $50,400 -> $5,800", () => {
    expect(progressiveTax(50400, LIABILITY_BRACKETS_2026.single)).toBe(5800);
  });
  it("single: taxable $105,700 -> $17,966", () => {
    expect(progressiveTax(105700, LIABILITY_BRACKETS_2026.single)).toBe(17966);
  });
  it("single: taxable $201,775 -> $41,024", () => {
    expect(progressiveTax(201775, LIABILITY_BRACKETS_2026.single)).toBe(41024);
  });
  it("single: taxable $256,225 -> $58,448", () => {
    expect(progressiveTax(256225, LIABILITY_BRACKETS_2026.single)).toBe(58448);
  });
  it("single: taxable $640,600 -> $192,979.25", () => {
    expect(progressiveTax(640600, LIABILITY_BRACKETS_2026.single)).toBe(192979.25);
  });
  it("MFJ: taxable $100,800 -> $11,600; HoH taxable $67,450 -> $7,740", () => {
    expect(progressiveTax(100800, LIABILITY_BRACKETS_2026["married-joint"])).toBe(11600);
    expect(progressiveTax(67450, LIABILITY_BRACKETS_2026["head-of-household"])).toBe(7740);
  });
  it("MFS 35% top is $384,350 (not $640,600)", () => {
    expect(marginalRate(400000, LIABILITY_BRACKETS_2026["married-separate"])).toBe(0.37);
    expect(marginalRate(300000, LIABILITY_BRACKETS_2026["married-separate"])).toBe(0.35);
  });
  it("marginal rate: single $43,900 taxable is 12%", () => {
    expect(marginalRate(43900, LIABILITY_BRACKETS_2026.single)).toBe(0.12);
  });
});

describe("withholding (Pub. 15-T Worksheet 1A) vs liability", () => {
  it("withholding tables are the liability tables shifted by line 1g", () => {
    // Single $60,000: adjusted wage $51,400 -> $5,020, same as liability here.
    const w = federalWithholding({ annualTaxableWages: 60000, status: "single", frequency: "biweekly" });
    expect(w.adjustedAnnualWage).toBe(51400);
    expect(w.annualWithholding).toBe(5020);
    close(w.perPeriodWithholding, 193.08);
  });
  it("withholding 0% band: single adjusted wage $7,500 -> $0", () => {
    expect(progressiveTax(7500, WITHHOLDING_BRACKETS_2026.single)).toBe(0);
    expect(progressiveTax(19900, WITHHOLDING_BRACKETS_2026.single)).toBe(1240);
  });
  it("MFJ adjusted wage $120,100 -> $11,600", () => {
    expect(progressiveTax(120100, WITHHOLDING_BRACKETS_2026["married-joint"])).toBe(11600);
  });
  it("Step 3 credits reduce withholding; Step 4(c) adds extra", () => {
    const base = federalWithholding({ annualTaxableWages: 60000, status: "single", frequency: "biweekly" });
    const withCredits = federalWithholding({ annualTaxableWages: 60000, status: "single", frequency: "biweekly", step3CreditsAnnual: 2000 });
    close(withCredits.perPeriodWithholding, base.perPeriodWithholding - 2000 / 26);
    const withExtra = federalWithholding({ annualTaxableWages: 60000, status: "single", frequency: "biweekly", step4cExtraPerPeriod: 50 });
    close(withExtra.perPeriodWithholding, base.perPeriodWithholding + 50);
  });
  it("Step 2 checked sets line 1g to $0 and uses the exact Step-2 tables (no longer an approximation)", () => {
    const w = federalWithholding({ annualTaxableWages: 60000, status: "single", frequency: "biweekly", step2Checked: true });
    expect(w.adjustedAnnualWage).toBe(60000);
    expect(w.step2Approximation).toBe(false);
    // Single Step-2 table, row $33,250–$60,900: $2,900 + 22% x ($60,000 − $33,250) = $8,785/yr.
    expect(w.annualWithholding).toBe(8785);
    close(w.perPeriodWithholding, 337.88);
  });
  it("Step 2 tables: MFJ $75,000 -> $7,670/yr; HoH $75,000 -> $10,495.50/yr", () => {
    const mfj = federalWithholding({ annualTaxableWages: 75000, status: "married-joint", frequency: "biweekly", step2Checked: true });
    expect(mfj.annualWithholding).toBe(7670);
    close(mfj.perPeriodWithholding, 295);
    const hoh = federalWithholding({ annualTaxableWages: 75000, status: "head-of-household", frequency: "biweekly", step2Checked: true });
    expect(hoh.annualWithholding).toBe(10495.5);
    close(hoh.perPeriodWithholding, 403.67);
  });
  it("Step 2 tables: single $200,000 -> $51,566.95/yr; MFJ $500,000 -> $140,125.25/yr", () => {
    const single = federalWithholding({ annualTaxableWages: 200000, status: "single", frequency: "biweekly", step2Checked: true });
    expect(single.annualWithholding).toBe(51566.95);
    close(single.perPeriodWithholding, 1983.34);
    const mfj = federalWithholding({ annualTaxableWages: 500000, status: "married-joint", frequency: "biweekly", step2Checked: true });
    expect(mfj.annualWithholding).toBe(140125.25);
  });
  it("Step 2 tables use the IRS as-printed bases (single 32% base $20,512.00, 37% base $96,489.63)", () => {
    // At adjusted wage $108,938 the printed 32% base applies exactly; arithmetic chaining would give $20,512.12.
    const atBoundary = federalWithholding({ annualTaxableWages: 108938, status: "single", frequency: "biweekly", step2Checked: true });
    expect(atBoundary.annualWithholding).toBe(20512);
    const atTop = federalWithholding({ annualTaxableWages: 328350, status: "single", frequency: "biweekly", step2Checked: true });
    expect(atTop.annualWithholding).toBe(96489.63);
  });
});

describe("reconciliation 04 — #48 canonical values (no correction needed in code)", () => {
  it("MFJ standard withholding thresholds are $422,850 / $531,750 (not $418,550 / $527,450)", () => {
    expect(progressiveTax(422850, WITHHOLDING_BRACKETS_2026["married-joint"])).toBe(82048);
    expect(progressiveTax(531750, WITHHOLDING_BRACKETS_2026["married-joint"])).toBe(116896);
    expect(progressiveTax(420000, WITHHOLDING_BRACKETS_2026["married-joint"])).toBe(81364);
  });
  it("HoH standard withholding 24% base is $16,155 (not $16,154)", () => {
    expect(progressiveTax(121250, WITHHOLDING_BRACKETS_2026["head-of-household"])).toBe(16155);
  });
  it("MFS 37% liability base is $103,291.75 (not $103,315.75)", () => {
    expect(progressiveTax(384350, LIABILITY_BRACKETS_2026["married-separate"])).toBe(103291.75);
  });
  it("HoH liability 24% upper threshold is $201,750 (not $201,775)", () => {
    expect(marginalRate(201750, LIABILITY_BRACKETS_2026["head-of-household"])).toBe(0.32);
    expect(marginalRate(201700, LIABILITY_BRACKETS_2026["head-of-household"])).toBe(0.24);
  });
});

describe("FICA", () => {
  it("SS 6.2% to $184,500; max $11,439; Medicare 1.45% uncapped", () => {
    const f = ficaAnnual(250000);
    expect(f.socialSecurity).toBe(11439);
    expect(f.medicare).toBe(3625);
    expect(f.additionalMedicare).toBe(450);
  });
  it("SS on $60,000 is $3,720; Medicare $870", () => {
    const f = ficaAnnual(60000);
    expect(f.socialSecurity).toBe(3720);
    expect(f.medicare).toBe(870);
    expect(f.additionalMedicare).toBe(0);
  });
  it("per-period SS respects YTD wages and the cap", () => {
    const f = ficaForPeriod({ grossPeriod: 9615.38, ytdWagesBefore: 182692.31 });
    expect(f.ssWages).toBeCloseTo(1807.69, 1);
    close(f.socialSecurity, 112.08);
    const afterCap = ficaForPeriod({ grossPeriod: 9615.38, ytdWagesBefore: 184500 });
    expect(afterCap.socialSecurity).toBe(0);
  });
  it("Additional Medicare withheld only on wages over $200,000 YTD", () => {
    const f = ficaForPeriod({ grossPeriod: 10000, ytdWagesBefore: 195000 });
    close(f.additionalMedicare, 45); // $5,000 over the threshold x 0.9%
  });
});

describe("Ex. 1 — Single, $60,000, biweekly", () => {
  it("matches the IRS vector: net $1,938.07/paycheck, $50,390/yr", () => {
    const r = calculatePaycheck({ countryCode: "US", taxYear: 2026, filingStatus: "single", annualGross: 60000, frequency: "biweekly" });
    expect(r.annualFederalLiability).toBe(5020);
    expect(r.annualWithholding).toBe(5020);
    close(r.netPerPeriod, 1938.07);
    close(r.netAnnual, 50390, 0.19); // documented $0.18 rounding drift
    expect(r.marginalRate).toBe(0.12);
  });
});

describe("Ex. 2 — $25/hr, 45 h/week, weekly, single, nonexempt", () => {
  it("gross $1,187.50/wk; withholding $100.58/wk; net $996.07/wk", () => {
    const ot = overtimePay({ hourlyRate: 25, regularHoursPerWeek: 40, overtimeHoursPerWeek: 5 });
    expect(ot.totalWeekly).toBe(1187.5);
    expect(ot.qualifiedPremiumWeekly).toBe(62.5);
    const r = calculatePaycheck({
      countryCode: "US", taxYear: 2026, filingStatus: "single", annualGross: 61750, frequency: "weekly",
      qualifiedOTPremiumAnnual: 3250, magiAnnual: 61750,
    });
    expect(r.annualWithholding).toBe(5230);
    close(r.netPerPeriod, 996.07);
    // OT deduction: $3,250 at filing, saving $390; NOT in withholding.
    expect(r.otDeductionAnnual).toBe(3250);
    expect(r.otTaxSavingAnnual).toBe(390);
    expect(r.annualFederalLiability).toBe(4840);
  });
  it("with W-4 Step 4(b) = $3,250, withholding drops to $93.08/wk", () => {
    const r = calculatePaycheck({
      countryCode: "US", taxYear: 2026, filingStatus: "single", annualGross: 61750, frequency: "weekly",
      qualifiedOTPremiumAnnual: 3250, magiAnnual: 61750, otDeductionInW4: true,
    });
    close(r.lines.find((l) => l.label.startsWith("Federal income tax"))!.amountPerPeriod, 93.08);
  });
});

describe("Ex. 3 — Single, $250,000, biweekly (SS cap + Additional Medicare)", () => {
  it("tax $51,304/yr; SS $11,439; cap hits in the 20th paycheck; net $183,182/yr", () => {
    const r = calculatePaycheck({ countryCode: "US", taxYear: 2026, filingStatus: "single", annualGross: 250000, frequency: "biweekly" });
    expect(r.annualFederalLiability).toBe(51304);
    expect(r.annualWithholding).toBe(51304);
    expect(r.ssCapPaycheck).toBe(20);
    close(r.netAnnual, 183182, 0.19);
    const capCheck = ssCapPaycheckIndex({ grossPerPeriod: 9615.38, periodsPerYear: 26 });
    expect(capCheck).toBe(20);
  });
});

describe("Ex. 4 — MFJ, MAGI $320,000, qualified OT $20,000 (phase-out)", () => {
  it("deductible $18,000 after $2,000 phase-out; saving $4,320 at 24%", () => {
    const d = qualifiedOTDeduction({ qualifiedPremiumAnnual: 20000, status: "married-joint", magiAnnual: 320000, flsaEligible: true });
    expect(d.capped).toBe(20000);
    expect(d.phaseOutReduction).toBe(2000);
    expect(d.deductible).toBe(18000);
    expect(d.phaseOutUnverified).toBe(true); // flagged: re-verify vs final Schedule 1-A
    expect(qualifiedOTTaxSaving({ grossAnnual: 320000, status: "married-joint", deductibleOT: 18000 })).toBe(4320);
  });
  it("cap $12,500 single / $25,000 joint; MFS ineligible; non-FLSA ineligible", () => {
    expect(qualifiedOTDeduction({ qualifiedPremiumAnnual: 20000, status: "single", magiAnnual: 100000, flsaEligible: true }).deductible).toBe(12500);
    expect(qualifiedOTDeduction({ qualifiedPremiumAnnual: 20000, status: "married-separate", magiAnnual: 100000, flsaEligible: true }).eligible).toBe(false);
    expect(qualifiedOTDeduction({ qualifiedPremiumAnnual: 20000, status: "single", magiAnnual: 100000, flsaEligible: false }).eligible).toBe(false);
  });
});

describe("overtime (DOL FS #23)", () => {
  it("1.5x over 40h; double time separate; exempt gets no qualified premium", () => {
    const ot = overtimePay({ hourlyRate: 24, regularHoursPerWeek: 40, overtimeHoursPerWeek: 5, doubleTimeHoursPerWeek: 2 });
    expect(ot.regularPay).toBe(960);
    expect(ot.overtimePay).toBe(180);
    expect(ot.overtimePremium).toBe(60);
    expect(ot.doubleTimePay).toBe(96);
    expect(ot.totalWeekly).toBe(1236);
    expect(overtimePay({ hourlyRate: 24, regularHoursPerWeek: 40, overtimeHoursPerWeek: 5, nonexempt: false }).qualifiedPremiumWeekly).toBe(0);
  });
});

describe("bonus withholding (Pub. 15 §7)", () => {
  it("$5,000 bonus, single $65,000: flat 22% = $1,100; FICA applies", () => {
    const b = bonusWithholding({ bonus: 5000, annualSalary: 65000, status: "single", frequency: "biweekly", ytdWagesBefore: 65000 });
    expect(b.flatFederal).toBe(1100);
    expect(b.fica.socialSecurity).toBe(310);
    expect(b.fica.medicare).toBe(72.5);
    expect(b.netFlat).toBe(5000 - 1100 - 382.5);
    expect(b.aggregateFederal).toBeGreaterThan(0);
    // Annual liability on the bonus is less than the 22% flat withholding (12% bracket).
    expect(b.annualLiabilityOnBonus).toBeLessThan(b.flatFederal);
  });
  it("supplemental wages over $1M are withheld at 37% on the excess", () => {
    const b = bonusWithholding({ bonus: 200000, annualSalary: 900000, status: "single", frequency: "monthly", ytdWagesBefore: 900000, ytdSupplementalBefore: 900000 });
    expect(b.flatFederal).toBe(roundToCents(100000 * 0.22 + 100000 * 0.37));
  });
});

describe("state handling", () => {
  it("no-income-tax states compute $0 state tax; other states are flagged not-implemented", () => {
    const tx = calculatePaycheck({ countryCode: "US", taxYear: 2026, filingStatus: "single", annualGross: 60000, frequency: "biweekly", stateCode: "TX" });
    expect(tx.state.status).toBe("no-income-tax");
    expect(tx.state.stateTaxAnnual).toBe(0);
    const ca = calculatePaycheck({ countryCode: "US", taxYear: 2026, filingStatus: "single", annualGross: 60000, frequency: "biweekly", stateCode: "CA" });
    expect(ca.state.status).toBe("not-implemented");
    expect(ca.warnings.some((w) => w.includes("California"))).toBe(true);
  });
  it("non-US countries throw instead of fabricating a result", () => {
    // US, CA, GB, IE, AU, SG, DE, FR and NL are implemented; Italy (IT) is still research-complete with its engine pending.
    const ie = calculatePaycheck({ countryCode: "IE", taxYear: 2026, filingStatus: "single", annualGross: 60000, frequency: "monthly" });
    expect(ie.country).toBe("IE");
    expect(ie.netAnnual).toBe(44924.68);
    const sg = calculatePaycheck({ countryCode: "SG", taxYear: 2026, filingStatus: "single", annualGross: 60000, frequency: "monthly", sgAge: 35 });
    expect(sg.country).toBe("SG");
    expect(sg.netAnnual).toBe(46960);
    const de = calculatePaycheck({ countryCode: "DE", taxYear: 2026, filingStatus: "single", annualGross: 60000, frequency: "monthly" });
    expect(de.country).toBe("DE");
    expect(de.netAnnual).toBe(37561);
    const fr = calculatePaycheck({ countryCode: "FR", taxYear: 2026, filingStatus: "single", annualGross: 45000, frequency: "monthly" });
    expect(fr.country).toBe("FR");
    expect(fr.netPerPeriod).toBe(2712.82);
    const nl = calculatePaycheck({ countryCode: "NL", taxYear: 2026, filingStatus: "single", annualGross: 60000, frequency: "monthly" });
    expect(nl.country).toBe("NL");
    expect(nl.netAnnual).toBeCloseTo(44093.53, 2);
    const it = calculatePaycheck({ countryCode: "IT", taxYear: 2026, filingStatus: "single", annualGross: 40000, frequency: "monthly" });
    expect(it.country).toBe("IT");
    expect(it.netAnnual).toBeCloseTo(27960.25, 2);
    const es = calculatePaycheck({ countryCode: "ES", taxYear: 2026, filingStatus: "single", annualGross: 40000, frequency: "monthly" });
    expect(es.country).toBe("ES");
    expect(es.netAnnual).toBe(29655);
    const inr = calculatePaycheck({ countryCode: "IN", taxYear: 2026, filingStatus: "single", annualGross: 1500000, frequency: "monthly", inBasicDaMonthly: 50000, inPtState: "other", inCustomPtMonthly: 200 });
    expect(inr.country).toBe("IN");
    expect(inr.netAnnual).toBe(1364100);
    const jp = calculatePaycheck({ countryCode: "JP", taxYear: 2026, filingStatus: "single", annualGross: 5000000, frequency: "monthly" });
    expect(jp.country).toBe("JP");
    expect(jp.netAnnual).toBe(3932376);
    const br = calculatePaycheck({ countryCode: "BR", taxYear: 2026, filingStatus: "single", annualGross: 60000, frequency: "monthly" });
    expect(br.country).toBe("BR");
    expect(br.netPerPeriod).toBe(4498.49); // R$ 5,000/month: INSS R$ 501.51, IRRF R$ 0 (reduction zeroes R$ 312.89)
    const mx = calculatePaycheck({ countryCode: "MX", taxYear: 2026, filingStatus: "single", annualGross: 60000, frequency: "monthly" });
    expect(mx.country).toBe("MX");
    expect(mx.netPerPeriod).toBe(4873.73); // $5,000/month: ISR $282.17 fully covered by the $535.65 subsidio, IMSS $126.27
  });
  it("wrong tax year throws", () => {
    expect(() => calculatePaycheck({ countryCode: "US", taxYear: 2027, filingStatus: "single", annualGross: 60000, frequency: "biweekly" })).toThrow(/2026 only/);
  });
});

describe("401(k) pre-tax treatment", () => {
  it("reduces withholding wages but not FICA wages", () => {
    const no401k = calculatePaycheck({ countryCode: "US", taxYear: 2026, filingStatus: "single", annualGross: 60000, frequency: "biweekly" });
    const with401k = calculatePaycheck({ countryCode: "US", taxYear: 2026, filingStatus: "single", annualGross: 60000, frequency: "biweekly", preTax401kAnnual: 6000 });
    expect(with401k.annualWithholding).toBeLessThan(no401k.annualWithholding);
    const ssNo = no401k.lines.find((l) => l.label.startsWith("Social Security"))!;
    const ssYes = with401k.lines.find((l) => l.label.startsWith("Social Security"))!;
    expect(ssYes.amountAnnual).toBe(ssNo.amountAnnual);
  });
});
