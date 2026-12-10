/**
 * Tests for the Tier A state engines (src/lib/tax/us-states-b.ts).
 *
 * Every vector below is an exact-to-the-cent worked example from the
 * packages' verification records:
 *  - CA (#42): worked-examples.md vectors 1–4 + EDD Method B Examples
 *    A/B/E/F from verification/gating-california-edd-ftb.md §2f.
 *  - MI (#21): verification/blocked-michigan.md §7 vectors 1–3.
 *  - MD (#22): verification/blocked-maryland.md §6 vectors 1–2, plus the
 *    §6 skeleton for Example 3 ($250,000 single, Baltimore City) computed
 *    here from the verified MD figures + federal figures from us-2026.
 *  - MO (#25): verification/blocked-missouri.md §5 vectors A–C + the DOR
 *    worked example (§4c: $35,000 married-spouse-works → $707.81/yr).
 *  - OK (#30): verification/blocked-oklahoma.md §7 vectors 1–3.
 *
 * Rounding: annual lines are asserted exactly. Per-paycheck lines are
 * annual ÷ periods rounded half-up to the cent, and net per paycheck is
 * gross per paycheck minus the sum of the rounded per-paycheck lines, so
 * displayed lines always add up. That can differ by $0.01 from
 * net-annual ÷ periods — the worked examples themselves disclose this
 * drift (CA vectors 1/4, MI vector 2); where it occurs the test asserts
 * the line-based figure and says so.
 */

import { describe, expect, it } from "vitest";
import {
  calculateCaliforniaPaycheck,
  calculateMarylandPaycheck,
  calculateMichiganPaycheck,
  calculateMissouriPaycheck,
  calculateOklahomaPaycheck,
  californiaLiability,
  californiaMethodBWithholding,
  marylandCountyRate,
  marylandExemptionPerPerson,
  missouriWithholdingAnnual,
} from "../src/lib/tax/us-states-b";
import { ficaForPeriod } from "../src/lib/tax/us-2026";

describe("California (#42)", () => {
  it("V1 — single $80,000 biweekly (annual liability)", () => {
    const r = calculateCaliforniaPaycheck({ grossAnnual: 80000, status: "single", frequency: "biweekly" });
    expect(r.federalLiabilityAnnual).toBe(8770);
    expect(r.stateTaxAnnual).toBe(3065.12);
    expect(r.caTaxableIncome).toBe(74100);
    expect(r.socialSecurityAnnual).toBe(4960);
    expect(r.medicareAnnual).toBe(1160);
    expect(r.extraLines[0].amountAnnual).toBe(1040); // SDI 1.3%
    expect(r.netAnnual).toBe(61004.88);
    expect(r.federalLiabilityPerPeriod).toBe(337.31);
    expect(r.stateTaxPerPeriod).toBe(117.89);
    expect(r.socialSecurityPerPeriod).toBe(190.77);
    expect(r.medicarePerPeriod).toBe(44.62);
    expect(r.extraLines[0].amountPerPeriod).toBe(40);
    // Line-based net per paycheck is $2,346.33; annual ÷ 26 is $2,346.34 —
    // the $0.01 drift the worked example discloses.
    expect(r.netPerPeriod).toBe(2346.33);
  });

  it("V2 — MFJ $150,000 biweekly", () => {
    const r = calculateCaliforniaPaycheck({ grossAnnual: 150000, status: "married-joint", frequency: "biweekly" });
    expect(r.federalLiabilityAnnual).toBe(15340);
    expect(r.stateTaxAnnual).toBe(5330.24);
    expect(r.caTaxableIncome).toBe(138200);
    expect(r.socialSecurityAnnual).toBe(9300);
    expect(r.medicareAnnual).toBe(2175);
    expect(r.extraLines[0].amountAnnual).toBe(1950);
    expect(r.netAnnual).toBe(115904.76);
    expect(r.netPerPeriod).toBe(4457.88);
  });

  it("V3 — single $250,000 biweekly: SS capped, SDI uncapped, Additional Medicare $450", () => {
    const r = calculateCaliforniaPaycheck({ grossAnnual: 250000, status: "single", frequency: "biweekly" });
    expect(r.federalLiabilityAnnual).toBe(51304);
    expect(r.stateTaxAnnual).toBe(18860.86);
    expect(r.socialSecurityAnnual).toBe(11439); // capped at $184,500 wage base
    expect(r.medicareAnnual).toBe(3625);
    expect(r.additionalMedicareAnnual).toBe(450);
    expect(r.extraLines[0].amountAnnual).toBe(3250); // SDI: NO cap
    expect(r.netAnnual).toBe(161071.14);
    expect(r.netPerPeriod).toBe(6195.04);
  });

  it("V4 — hourly $20/hr, 45 hrs/week, weekly: annualised gross $49,400", () => {
    // 40 × $20 + 5 × $30 = $950/week × 52 = $49,400 (simple weekly OT model).
    // NOTE — worked-examples.md V4 is arithmetically WRONG on the CA line:
    // it applies 4% to ($43,500 − $27,157 = $16,343), but the 4% band tops
    // out at $42,861, so only $15,704 is taxed at 4% ($628.16) and the
    // remaining $639 is taxed at 6% ($38.34). Correct CA tax before credit
    // is $1,095.08, not $1,082.30, so CA tax is $937.08 (not $924.30) and
    // annual take-home is $40,293.62 (not $40,306.40). The engine follows
    // the verified FTB Schedule X table (whose bases reconcile band by band).
    const r = calculateCaliforniaPaycheck({ grossAnnual: 49400, status: "single", frequency: "weekly" });
    expect(r.federalLiabilityAnnual).toBe(3748);
    expect(r.stateTaxAnnual).toBe(937.08);
    expect(r.socialSecurityAnnual).toBe(3062.8);
    expect(r.medicareAnnual).toBe(716.3);
    expect(r.extraLines[0].amountAnnual).toBe(642.2);
    expect(r.netAnnual).toBe(40293.62);
    // Line-based weekly net is $774.87; annual ÷ 52 is $774.88 — $0.01 drift, disclosed.
    expect(r.netPerPeriod).toBe(774.87);
  });

  it("FTB Tax Table footnote applies at/below $100,000 of CA taxable income", () => {
    const low = calculateCaliforniaPaycheck({ grossAnnual: 80000, status: "single", frequency: "biweekly" });
    expect(low.warnings.join(" ")).toContain("FTB Tax Table");
    const high = calculateCaliforniaPaycheck({ grossAnnual: 150000, status: "married-joint", frequency: "biweekly" });
    expect(high.warnings.join(" ")).not.toContain("FTB Tax Table");
  });

  it("1% over-$1M surtax boundary: $1,000,000 taxable → $0; $1,000,001 → $0.01", () => {
    const at = californiaLiability({ incomeTaxWages: 1005900, status: "single" });
    expect(at.taxableIncome).toBe(1000000);
    expect(at.surtax).toBe(0);
    const over = californiaLiability({ incomeTaxWages: 1005901, status: "single" });
    expect(over.taxableIncome).toBe(1000001);
    expect(over.surtax).toBe(0.01);
  });

  it("$0 gross → $0 everywhere", () => {
    const r = calculateCaliforniaPaycheck({ grossAnnual: 0, status: "single", frequency: "biweekly" });
    expect(r.netAnnual).toBe(0);
    expect(r.federalLiabilityAnnual).toBe(0);
    expect(r.stateTaxAnnual).toBe(0);
    expect(r.socialSecurityAnnual).toBe(0);
  });

  it("Method B Example A — weekly $210 single, 1 allowance: under the $363 LIE → $0", () => {
    const w = californiaMethodBWithholding({
      annualWages: 210 * 52,
      status: "single",
      frequency: "weekly",
      regularAllowances: 1,
    });
    expect(w.lowIncomeExempt).toBe(true);
    expect(w.annualWithholding).toBe(0);
  });

  it("Method B Example B — biweekly $1,600 married, 3 allowances (1 estimated-deduction) → $2.38/paycheck", () => {
    const w = californiaMethodBWithholding({
      annualWages: 1600 * 26,
      status: "married-joint",
      frequency: "biweekly",
      regularAllowances: 2,
      estimatedDeductionAllowances: 1,
    });
    expect(w.annualWithholding).toBe(61.8);
    expect(w.perPeriodWithholding).toBe(2.38);
  });

  it("Method B Example E — semi-monthly $2,400 married, 4 allowances → $4.13/period", () => {
    const w = californiaMethodBWithholding({
      annualWages: 2400 * 24,
      status: "married-joint",
      frequency: "semimonthly",
      regularAllowances: 4,
    });
    expect(w.annualWithholding).toBe(99.2);
    expect(w.perPeriodWithholding).toBe(4.13);
  });

  it("Method B Example F — annual $57,000 married, 4 allowances → $7.17/month", () => {
    const w = californiaMethodBWithholding({
      annualWages: 57000,
      status: "married-joint",
      frequency: "monthly",
      regularAllowances: 4,
    });
    expect(w.annualWithholding).toBe(86);
    expect(w.perPeriodWithholding).toBe(7.17);
  });
});

describe("Michigan (#21)", () => {
  it("V1 — single $72,000 biweekly", () => {
    const r = calculateMichiganPaycheck({ grossAnnual: 72000, status: "single", frequency: "biweekly" });
    expect(r.federalLiabilityAnnual).toBe(7010);
    expect(r.federalLiabilityPerPeriod).toBe(269.62);
    expect(r.stateTaxAnnual).toBe(2809.25); // ($72,000 − $5,900) × 4.25% — $5,900 exemption is corroborated only
    expect(r.stateTaxPerPeriod).toBe(108.05);
    expect(r.socialSecurityPerPeriod).toBe(171.69);
    expect(r.medicarePerPeriod).toBe(40.15);
    expect(r.cityTaxAnnual).toBe(0);
    expect(r.netPerPeriod).toBe(2179.72);
  });

  it("V2 — MFJ $260,000 semimonthly: SS capped, Additional Medicare $90", () => {
    const r = calculateMichiganPaycheck({ grossAnnual: 260000, status: "married-joint", frequency: "semimonthly" });
    expect(r.federalLiabilityAnnual).toBe(39868);
    expect(r.socialSecurityAnnual).toBe(11439);
    expect(r.medicareAnnual).toBe(3770);
    expect(r.additionalMedicareAnnual).toBe(90); // 0.9% × ($260,000 − $250,000 MFJ liability threshold)
    expect(r.stateTaxAnnual).toBe(10548.5); // ($260,000 − 2 × $5,900) × 4.25%
    expect(r.stateTaxPerPeriod).toBe(439.52);
    expect(r.netAnnual).toBe(194284.5);
    // Per-line rounded net is $8,095.18; annual ÷ 24 is $8,095.19 — disclosed $0.01 drift.
    expect(r.netPerPeriod).toBe(8095.18);
  });

  it("V3 — hourly $28/hr, 45 hrs/week, weekly, Detroit resident", () => {
    // 40 × $28 + 5 × $42 = $1,330/week × 52 = $69,160/yr.
    const r = calculateMichiganPaycheck({
      grossAnnual: 69160,
      status: "single",
      frequency: "weekly",
      city: "detroit",
      cityResidency: "resident",
    });
    expect(r.federalLiabilityAnnual).toBe(6385.2);
    expect(r.federalLiabilityPerPeriod).toBe(122.79);
    expect(r.socialSecurityPerPeriod).toBe(82.46);
    expect(r.medicarePerPeriod).toBe(19.29);
    expect(r.stateTaxAnnual).toBe(2688.55);
    expect(r.stateTaxPerPeriod).toBe(51.7);
    expect(r.cityTaxAnnual).toBe(1645.44); // ($69,160 − $600) × 2.4%
    expect(r.netPerPeriod).toBe(1022.12);
    const noCity = calculateMichiganPaycheck({ grossAnnual: 69160, status: "single", frequency: "weekly" });
    expect(noCity.netPerPeriod).toBe(1053.76);
  });

  it("Grand Rapids resident: 1.5% on full wages (no verified exemption applied)", () => {
    const r = calculateMichiganPaycheck({
      grossAnnual: 69160,
      status: "single",
      frequency: "weekly",
      city: "grand-rapids",
      cityResidency: "resident",
    });
    expect(r.cityTaxAnnual).toBe(1037.4);
  });

  it("Detroit nonresident: 1.2%", () => {
    const r = calculateMichiganPaycheck({
      grossAnnual: 69160,
      status: "single",
      frequency: "weekly",
      city: "detroit",
      cityResidency: "nonresident",
    });
    expect(r.cityTaxAnnual).toBe(822.72); // ($69,160 − $600) × 1.2%
  });

  it("$0 gross → $0 everywhere", () => {
    const r = calculateMichiganPaycheck({ grossAnnual: 0, status: "single", frequency: "biweekly" });
    expect(r.netAnnual).toBe(0);
    expect(r.stateTaxAnnual).toBe(0);
  });
});

describe("Maryland (#22)", () => {
  it("V1 — single $65,000 biweekly, Anne Arundel (tiered 2.94%)", () => {
    const r = calculateMarylandPaycheck({
      grossAnnual: 65000,
      status: "single",
      frequency: "biweekly",
      county: "anne-arundel",
    });
    expect(r.mdTaxableNetIncome).toBe(58450); // $65,000 − $3,350 − $3,200
    expect(r.federalLiabilityAnnual).toBe(5620);
    expect(r.stateTaxAnnual).toBe(2723.88);
    expect(r.countyRate).toBe(0.0294);
    expect(r.countyTaxAnnual).toBe(1718.43);
    expect(r.socialSecurityAnnual).toBe(4030);
    expect(r.medicareAnnual).toBe(942.5);
    expect(r.netAnnual).toBe(49965.19);
    expect(r.netPerPeriod).toBe(1921.75);
  });

  it("V2 — MFJ hourly $28, 80 + 8 OT hrs, biweekly, Montgomery 3.20%", () => {
    // Gross per period $2,576; annualised $66,976.
    const r = calculateMarylandPaycheck({
      grossAnnual: 66976,
      status: "married-joint",
      frequency: "biweekly",
      county: "montgomery",
      dependents: 0,
    });
    expect(r.mdTaxableNetIncome).toBe(53876); // $66,976 − $6,700 − 2 × $3,200
    expect(r.federalLiabilityAnnual).toBe(3677.12);
    expect(r.stateTaxAnnual).toBe(2506.61);
    expect(r.countyRate).toBe(0.032);
    expect(r.countyTaxAnnual).toBe(1724.03);
    // Per-period FICA lines match the vector exactly ($159.71 / $37.35).
    // NOTE — the vector's ANNUAL FICA figures ($4,152.46 / $971.10) are
    // per-period-rounded × 26, not the exact annuals (6.2% × $66,976 =
    // $4,152.51; 1.45% × $66,976 = $971.15), which contradicts the vector's
    // own method note ("annual totals are computed from unrounded annual
    // figures"). The engine uses the exact annuals, so annual net is
    // $53,944.58 here vs the vector's $53,944.68 (a $0.10 difference from
    // the vector's per-period-derived annuals). Per-period net matches.
    expect(r.socialSecurityAnnual).toBe(4152.51);
    expect(r.socialSecurityPerPeriod).toBe(159.71);
    expect(r.medicareAnnual).toBe(971.15);
    expect(r.medicarePerPeriod).toBe(37.35);
    expect(r.netAnnual).toBe(53944.58);
    expect(r.netPerPeriod).toBe(2074.79);
  });

  it("Example 3 skeleton — single $250,000 biweekly, Baltimore City 3.20%", () => {
    const r = calculateMarylandPaycheck({
      grossAnnual: 250000,
      status: "single",
      frequency: "biweekly",
      county: "baltimore-city",
    });
    // MD taxable: $250,000 − $3,350 − $0 (exemption $0, FAGI > $200,000 single).
    expect(r.mdTaxableNetIncome).toBe(246650);
    expect(r.federalLiabilityAnnual).toBe(51304);
    expect(r.stateTaxAnnual).toBe(12575.75); // $7,260 + 5.50% × ($246,650 − $150,000)
    expect(r.countyTaxAnnual).toBe(7892.8); // 3.20% × $246,650
    expect(r.socialSecurityAnnual).toBe(11439);
    expect(r.medicareAnnual).toBe(3625);
    expect(r.additionalMedicareAnnual).toBe(450);
    expect(r.netAnnual).toBe(162713.45);
  });

  it("Frederick tiered rates apply to the whole taxable income in the band", () => {
    expect(marylandCountyRate("frederick", 30000, "single")).toBe(0.0275);
    expect(marylandCountyRate("frederick", 30000, "married-joint")).toBe(0.0275);
    expect(marylandCountyRate("frederick", 20000, "single")).toBe(0.0225);
    expect(marylandCountyRate("frederick", 200000, "married-joint")).toBe(0.0296);
    expect(marylandCountyRate("anne-arundel", 60000, "married-joint")).toBe(0.027);
    expect(marylandCountyRate("anne-arundel", 60000, "single")).toBe(0.0294);
  });

  it("Exemption phase-out by federal AGI", () => {
    expect(marylandExemptionPerPerson(90000, "single")).toBe(3200);
    expect(marylandExemptionPerPerson(110000, "single")).toBe(1600);
    expect(marylandExemptionPerPerson(140000, "single")).toBe(800);
    expect(marylandExemptionPerPerson(160000, "single")).toBe(0);
    expect(marylandExemptionPerPerson(160000, "married-joint")).toBe(1600);
    expect(marylandExemptionPerPerson(210000, "married-joint")).toBe(0);
  });

  it("No county selected → no county tax, with a warning", () => {
    const r = calculateMarylandPaycheck({ grossAnnual: 65000, status: "single", frequency: "biweekly" });
    expect(r.countyTaxAnnual).toBe(0);
    expect(r.warnings.join(" ")).toContain("No county selected");
  });

  it("Nonresident → 2.25% additional state tax, no county tax", () => {
    const r = calculateMarylandPaycheck({
      grossAnnual: 65000,
      status: "single",
      frequency: "biweekly",
      county: "nonresident",
    });
    expect(r.countyRate).toBe(0);
    expect(r.countyTaxAnnual).toBe(1315.13); // 2.25% × $58,450
  });
});

describe("Missouri (#25)", () => {
  it("Vector A — $25/hr × 40 hrs, biweekly, single, $52,000/yr", () => {
    const r = calculateMissouriPaycheck({ grossAnnual: 52000, status: "single", frequency: "biweekly" });
    expect(r.federalLiabilityAnnual).toBe(4060); // annual liability, NOT withholding — labelled
    expect(r.federalLiabilityPerPeriod).toBe(156.15);
    expect(r.moWithholdingAnnual).toBe(1506.81); // $263 + 4.7% × ($35,900 − $9,436)
    expect(r.stateTaxPerPeriod).toBe(58); // DOR whole-dollar rounding
    expect(r.socialSecurityPerPeriod).toBe(124);
    expect(r.medicarePerPeriod).toBe(29);
    expect(r.netPerPeriod).toBe(1632.85);
  });

  it("Vector B — $72,000 semimonthly, MFJ, $200/paycheck 401(k), spouse does not work", () => {
    const r = calculateMissouriPaycheck({
      grossAnnual: 72000,
      status: "married-joint",
      frequency: "semimonthly",
      preTaxAnnual: 4800,
      spouseWorks: false,
    });
    expect(r.federalLiabilityAnnual).toBe(3704);
    expect(r.federalLiabilityPerPeriod).toBe(154.33);
    expect(r.moWithholdingAnnual).toBe(1464.51);
    expect(r.stateTaxPerPeriod).toBe(61);
    // 401(k) reduces income-tax wages only — FICA stays on the full $3,000/paycheck.
    expect(r.socialSecurityPerPeriod).toBe(186);
    expect(r.medicarePerPeriod).toBe(43.5);
    expect(r.netPerPeriod).toBe(2355.17);
  });

  it("Vector C — $200,000 biweekly, single: SS cap, Additional Medicare $0 at the trigger", () => {
    const r = calculateMissouriPaycheck({ grossAnnual: 200000, status: "single", frequency: "biweekly" });
    expect(r.federalLiabilityAnnual).toBe(36734);
    expect(r.federalLiabilityPerPeriod).toBe(1412.85);
    expect(r.socialSecurityAnnual).toBe(11439);
    expect(r.medicarePerPeriod).toBe(111.54);
    expect(r.additionalMedicareAnnual).toBe(0); // exactly at the $200,000 trigger
    expect(r.moWithholdingAnnual).toBe(8462.81);
    expect(r.stateTaxPerPeriod).toBe(325);
  });

  it("DOR worked example — married spouse works, $35,000 → $707.81/yr", () => {
    expect(missouriWithholdingAnnual(35000 - 16100)).toBe(707.81);
  });

  it("St. Louis earnings tax is a further 1.0% of gross", () => {
    const r = calculateMissouriPaycheck({
      grossAnnual: 52000,
      status: "single",
      frequency: "biweekly",
      earningsCity: "st-louis",
    });
    expect(r.earningsTaxAnnual).toBe(520);
    expect(r.netPerPeriod).toBe(1612.85); // $1,632.85 − $20.00
  });

  it("Spouse-works toggle changes the MO deduction ($16,100 vs $32,200)", () => {
    const works = calculateMissouriPaycheck({
      grossAnnual: 72000,
      status: "married-joint",
      frequency: "semimonthly",
      preTaxAnnual: 4800,
      spouseWorks: true,
    });
    // Taxable $67,200 − $16,100 = $51,100 → $263 + 4.7% × $41,664 = $2,221.21
    expect(works.moTaxableIncome).toBe(51100);
    expect(works.moWithholdingAnnual).toBe(2221.21);
  });
});

describe("Oklahoma (#30)", () => {
  it("Vector 1 — $65,000/yr biweekly, single, 0 allowances", () => {
    const r = calculateOklahomaPaycheck({ grossAnnual: 65000, status: "single", frequency: "biweekly" });
    expect(r.federalWithholdingAnnual).toBe(5620);
    expect(r.federalWithholdingPerPeriod).toBe(216.15);
    expect(r.socialSecurityPerPeriod).toBe(155);
    expect(r.medicarePerPeriod).toBe(36.25);
    expect(r.okWithholdingAnnual).toBe(2424.5); // $109.25 + 4.5% × ($65,000 − $13,550)
    expect(r.stateTaxPerPeriod).toBe(93.25); // unrounded so the annual total reconciles
    expect(r.netPerPeriod).toBe(1999.35);
    // NOTE — the vector's annual take-home $51,983.10 is per-period × 26;
    // the exact annual recomputation (annual gross − annual taxes) is
    // $51,983.00. The OK spec requires the annual recomputation, so the
    // engine reports $51,983.00.
    expect(r.netAnnual).toBe(51983);
    expect(r.okLiabilityAnnual).toBe(2379.5); // $109.25 + 4.5% × ($57,650 − $7,200)
  });

  it("Vector 2 — $22/hr, 40 + 6 OT hrs, weekly, MFJ", () => {
    // Gross $1,078/week (regular $880 + OT 6 × $33); annualised $56,056.
    const r = calculateOklahomaPaycheck({ grossAnnual: 56056, status: "married-joint", frequency: "weekly" });
    expect(r.federalWithholdingAnnual).toBe(2385.6);
    expect(r.federalWithholdingPerPeriod).toBe(45.88);
    expect(r.socialSecurityPerPeriod).toBe(66.84);
    expect(r.medicarePerPeriod).toBe(15.63);
    expect(r.okWithholdingAnnual).toBe(1521.52); // $218.50 + 4.5% × ($56,056 − $27,100)
    expect(r.stateTaxPerPeriod).toBe(29.26);
    expect(r.netPerPeriod).toBe(920.39);
  });

  it("Vector 3 — $250,000/yr monthly, single: SS cap + Additional Medicare $450/yr", () => {
    const r = calculateOklahomaPaycheck({ grossAnnual: 250000, status: "single", frequency: "monthly" });
    expect(r.socialSecurityAnnual).toBe(11439);
    expect(r.additionalMedicareAnnual).toBe(450);
    // Crossing month (month 9): remaining base $17,833.36 × 6.2% = $1,105.67.
    const month9 = ficaForPeriod({ grossPeriod: 20833.33, ytdWagesBefore: 166666.64 });
    expect(month9.socialSecurity).toBe(1105.67);
    // Month 10: $8,333.30 over the $200,000 trigger × 0.9% = $75.00.
    const month10 = ficaForPeriod({ grossPeriod: 20833.33, ytdWagesBefore: 187499.97 });
    expect(month10.additionalMedicare).toBe(75);
    expect(month10.socialSecurity).toBe(0);
  });

  it("OK-W-4 allowance reduces the withholding base by $1,000 each", () => {
    const r = calculateOklahomaPaycheck({
      grossAnnual: 65000,
      status: "single",
      frequency: "biweekly",
      okAllowances: 1,
    });
    expect(r.okWithholdingAnnual).toBe(2379.5); // $109.25 + 4.5% × ($64,000 − $13,550)
  });

  it("$0 gross → $0 everywhere", () => {
    const r = calculateOklahomaPaycheck({ grossAnnual: 0, status: "single", frequency: "biweekly" });
    expect(r.netAnnual).toBe(0);
    expect(r.okWithholdingAnnual).toBe(0);
  });
});
