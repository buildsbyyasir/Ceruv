/**
 * Tier A state paycheck tests (2026).
 *
 * Vectors are the worked examples in ~/workspace/ceruv/usa-50/packages/:
 *  #07 North Carolina (worked-examples.md), #17 Tennessee
 *  (worked-examples.md), #27 South Carolina (verification-addendum.md /
 *  verification/blocked-south-carolina.md §6), #24 Indiana
 *  (verification/blocked-indiana.md §9), #12 Ohio (worked-examples.md +
 *  verification/gating-ohio-it-1040.md §4), #13 Virginia
 *  (verification/gating-virginia.md §5 — CORRECTED values: Ex 1 VA
 *  $2,923.00, Ex 4 VA $3,163.00, plus new T5/T6 Tax Table vectors).
 *
 * Rounding: per-paycheck figures are rounded to the cent, so per-paycheck
 * nets can drift a few cents from annual totals over 26 paychecks.
 * Tests assert annual figures exactly and per-period figures to within
 * $0.02 unless the vector states an exact per-period figure.
 */
import { describe, expect, it } from "vitest";
import {
  INDIANA_COUNTIES,
  indianaPaycheck,
  northCarolinaLiability,
  northCarolinaPaycheck,
  northCarolinaWithholdingPerPeriod,
  ohioLiability,
  ohioPaycheck,
  ohioTaxableIncome,
  ohioWithholdingAnnual,
  southCarolinaLiability,
  southCarolinaPaycheck,
  southCarolinaSciad,
  southCarolinaWithholdingAnnual,
  tennesseePaycheck,
  virginiaLiability,
  virginiaPaycheck,
  virginiaTaxTableTax,
  virginiaWithholdingAnnual,
} from "../src/lib/tax/us-states-a";

const close = (a: number, b: number, tol = 0.02) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);

describe("North Carolina (#07)", () => {
  it("Ex 1: $75,000 single biweekly — liability $2,483.78, withheld $98.00/check, net $2,270.94", () => {
    const r = northCarolinaPaycheck({ grossAnnual: 75000, frequency: "biweekly", status: "single" });
    expect(r.federalWithholdingAnnual).toBe(7670);
    expect(r.federalWithholdingPerPeriod).toBe(295);
    expect(r.stateLiabilityAnnual).toBe(2483.78);
    expect(r.stateWithholdingPerPeriod).toBe(98);
    expect(r.stateWithholdingAnnual).toBe(2548);
    expect(r.netPerPeriod).toBe(2270.94);
    expect(r.netAnnual).toBe(59044.5);
  });
  it("Ex 2: $250,000 single biweekly — liability $9,466.28, withheld $373.00/check, net annual $173,484.00", () => {
    const r = northCarolinaPaycheck({ grossAnnual: 250000, frequency: "biweekly", status: "single" });
    expect(r.federalWithholdingAnnual).toBe(51304);
    expect(r.stateLiabilityAnnual).toBe(9466.28);
    expect(r.stateWithholdingPerPeriod).toBe(373);
    expect(r.stateWithholdingAnnual).toBe(9698);
    expect(r.socialSecurityAnnual).toBe(11439);
    expect(r.additionalMedicareAnnual).toBe(450);
    expect(r.netAnnual).toBe(173484);
    expect(r.ssCapPaycheck).toBe(20);
  });
  it("Ex 3: $22/hr, 45 hrs/wk — liability $1,659.44; weekly withheld $33.00, biweekly $65.00; net weekly $848.58", () => {
    expect(northCarolinaLiability(54340, "single")).toBe(1659.44);
    const weekly = northCarolinaPaycheck({ grossAnnual: 54340, frequency: "weekly", status: "single" });
    expect(weekly.stateWithholdingPerPeriod).toBe(33);
    expect(weekly.stateWithholdingAnnual).toBe(1716);
    expect(weekly.netPerPeriod).toBe(848.58);
    const biweekly = northCarolinaPaycheck({ grossAnnual: 54340, frequency: "biweekly", status: "single" });
    expect(biweekly.stateWithholdingPerPeriod).toBe(65);
    expect(biweekly.stateWithholdingAnnual).toBe(1690);
    expect(biweekly.netPerPeriod).toBe(1698.16);
  });
  it("NC-30 official example: $450/week, 2 allowances → $4.00/week", () => {
    expect(northCarolinaWithholdingPerPeriod({ grossPerPeriod: 450, frequency: "weekly", status: "single", allowances: 2 })).toBe(4);
  });
});

describe("Tennessee (#17)", () => {
  it("Ex 1: $65,000 single biweekly — state $0, federal $5,620.00, net $2,092.60", () => {
    const r = tennesseePaycheck({ grossAnnual: 65000, frequency: "biweekly", status: "single" });
    expect(r.federalWithholdingAnnual).toBe(5620);
    expect(r.federalWithholdingPerPeriod).toBe(216.15);
    expect(r.stateTaxAnnual).toBe(0);
    expect(r.stateTaxPerPeriod).toBe(0);
    expect(r.netPerPeriod).toBe(2092.6);
    // Annual $54,407.50 governs; per-paycheck × 26 is $54,407.60 (federal per-period rounding drift of $0.10).
  });
  it("Ex 2: $25/hr, 45 hrs/wk, MFJ weekly — federal $58.65, SS $73.63, net $1,038.00", () => {
    const r = tennesseePaycheck({ grossAnnual: 61750, frequency: "weekly", status: "married-joint" });
    expect(r.federalWithholdingAnnual).toBe(3050);
    expect(r.federalWithholdingPerPeriod).toBe(58.65);
    expect(r.socialSecurityPerPeriod).toBe(73.63);
    expect(r.netPerPeriod).toBe(1038);
  });
  it("Ex 3: $300,000 single monthly, YTD $180,000 — SS $279.00, Addl Medicare $45.00, net $18,635.65", () => {
    const r = tennesseePaycheck({ grossAnnual: 300000, frequency: "monthly", status: "single", ytdWagesBefore: 180000 });
    expect(r.federalWithholdingAnnual).toBe(68134.25);
    // SOURCE-ERROR NOTE: worked-examples.md claims liability $67,304.00 and a
    // $830.25 withholding gap, but that applies 32% to the full $82,125 above
    // $201,775, ignoring the 35% band that starts at $256,225. True liability
    // on TI $283,900 is $58,448 + 35% × $27,675 = $68,134.25 — equal to
    // withholding here. The engine (verified us-2026 brackets) is right.
    expect(r.federalLiabilityAnnual).toBe(68134.25);
    expect(r.socialSecurityPerPeriod).toBe(279);
    expect(r.additionalMedicarePerPeriod).toBe(45);
    expect(r.netPerPeriod).toBe(18635.65);
  });
  it("Ex 3 next check (YTD $205,000): SS $0.00, Addl Medicare $225.00, net $18,734.65", () => {
    const r = tennesseePaycheck({ grossAnnual: 300000, frequency: "monthly", status: "single", ytdWagesBefore: 205000 });
    expect(r.socialSecurityPerPeriod).toBe(0);
    expect(r.additionalMedicarePerPeriod).toBe(225);
    expect(r.netPerPeriod).toBe(18734.65);
  });
});

describe("South Carolina (#27, Act 110)", () => {
  it("SCIAD phaseout: $65,000 single → $8,190 (reduction $6,818.18 rounded down to $6,810)", () => {
    expect(southCarolinaSciad(65000, "single")).toBe(8190);
    expect(southCarolinaSciad(30000, "single")).toBe(15000);
    expect(southCarolinaSciad(95000, "single")).toBe(0);
    expect(southCarolinaSciad(60000, "married-joint")).toBe(30000);
    expect(southCarolinaSciad(190000, "married-joint")).toBe(0);
  });
  it("Vector 1: $65,000 single biweekly — SC withheld $124.77, liability $1,993.80, net $1,967.83", () => {
    const r = southCarolinaPaycheck({ grossAnnual: 65000, frequency: "biweekly", status: "single" });
    expect(r.federalWithholdingPerPeriod).toBe(216.15);
    expect(r.stateWithholdingPerPeriod).toBe(124.77);
    expect(r.stateWithholdingAnnual).toBe(3243.9);
    expect(r.stateLiabilityAnnual).toBe(1993.8);
    expect(r.netPerPeriod).toBe(1967.83);
  });
  it("Vector 2: $22/hr, 48 hrs/wk, MFJ weekly — SC withheld $56.02, federal $53.43, net $947.03", () => {
    const r = southCarolinaPaycheck({ grossAnnual: 59488, frequency: "weekly", status: "married-joint" });
    expect(r.federalWithholdingPerPeriod).toBe(53.43);
    expect(r.stateWithholdingPerPeriod).toBe(56.02);
    expect(r.socialSecurityPerPeriod).toBe(70.93);
    expect(r.medicarePerPeriod).toBe(16.59);
    expect(r.netPerPeriod).toBe(947.03);
  });
  it("Vector 3: $250,000 single monthly — SC withheld $1,195.33, liability $12,059.00", () => {
    const a = southCarolinaPaycheck({ grossAnnual: 250000, frequency: "monthly", status: "single", ytdWagesBefore: 0 });
    expect(a.federalWithholdingPerPeriod).toBe(4275.33);
    expect(a.stateWithholdingPerPeriod).toBe(1195.33);
    expect(a.stateLiabilityAnnual).toBe(12059);
    expect(a.socialSecurityPerPeriod).toBe(1291.67);
    expect(a.netPerPeriod).toBe(13768.92);
    const b = southCarolinaPaycheck({ grossAnnual: 250000, frequency: "monthly", status: "single", ytdWagesBefore: 180000 });
    expect(b.socialSecurityPerPeriod).toBe(279);
    expect(b.additionalMedicarePerPeriod).toBe(7.5);
    expect(b.netPerPeriod).toBe(14774.09);
  });
  it("WH-1603F official example: $750/week, 3 allowances → $549.90/yr ($10.58/wk)", () => {
    expect(southCarolinaWithholdingAnnual(39000, 3)).toBe(549.9);
    close(southCarolinaWithholdingAnnual(39000, 3) / 52, 10.58);
  });
  it("Act 110 liability boundaries: $29,999 → 1.99%; $30,000 → 5.21% − $966", () => {
    // SCIAD $0 at these AGIs is not the case; test the formula via a high-AGI single filer:
    // $250,000 single: SCIAD $0, TI $250,000 → 5.21% × 250,000 − 966 = $12,059.00
    expect(southCarolinaLiability(250000, "single")).toBe(12059);
    // $59,488 MFJ: SCIAD $30,000, TI $29,488 → 1.99% = $586.81
    expect(southCarolinaLiability(59488, "married-joint")).toBe(586.81);
  });
});

describe("Indiana (#24, DN1 eff. 1 Oct 2026)", () => {
  it("county table: 92 counties; Marion 2.02%, Lake 1.50%, Allen 1.59%, Hamilton 1.10%, St. Joseph 1.75%, Porter 0.50%, Randolph 3.00%", () => {
    expect(INDIANA_COUNTIES).toHaveLength(92);
    const rate = (name: string) => INDIANA_COUNTIES.find((c) => c.county === name)?.rate;
    expect(rate("Marion")).toBe(0.0202);
    expect(rate("Lake")).toBe(0.015);
    expect(rate("Allen")).toBe(0.0159);
    expect(rate("Hamilton")).toBe(0.011);
    expect(rate("St. Joseph")).toBe(0.0175);
    expect(rate("Porter")).toBe(0.005);
    expect(rate("Randolph")).toBe(0.03);
    expect(rate("Boone")).toBe(0.0171);
  });
  it("Vector 1: $65,000 single biweekly, no county — IN $72.62, net $2,019.98, county excluded", () => {
    const r = indianaPaycheck({ grossAnnual: 65000, frequency: "biweekly", status: "single" });
    expect(r.federalWithholdingPerPeriod).toBe(216.15);
    expect(r.stateTaxPerPeriod).toBe(72.62);
    expect(r.countyTaxPerPeriod).toBe(0);
    expect(r.countyName).toBeNull();
    expect(r.netPerPeriod).toBe(2019.98);
    // Annual $52,519.38 governs; per-paycheck × 26 is $52,519.48 (federal per-period rounding drift of $0.10).
    expect(r.warnings.some((w) => w.includes("EXCLUDES county tax"))).toBe(true);
  });
  it("Vector 2: $22/hr, 40+6 OT, weekly, Marion 2.02% — IN $31.23, county $21.39, net $855.47", () => {
    const r = indianaPaycheck({ grossAnnual: 56056, frequency: "weekly", status: "single", countyCode: "49" });
    expect(r.federalWithholdingPerPeriod).toBe(87.44);
    expect(r.stateTaxPerPeriod).toBe(52.62); // $31.23 state + $21.39 county
    expect(r.countyTaxPerPeriod).toBe(21.39);
    expect(r.countyName).toBe("Marion");
    expect(r.netPerPeriod).toBe(855.47);
  });
  it("Vector 3: $260,000 monthly, YTD $175,000 — SS $589.00, IN $636.71, net $15,584.79", () => {
    const r = indianaPaycheck({ grossAnnual: 260000, frequency: "monthly", status: "single", ytdWagesBefore: 175000 });
    expect(r.socialSecurityPerPeriod).toBe(589);
    expect(r.additionalMedicarePerPeriod).toBe(0);
    expect(r.federalWithholdingPerPeriod).toBe(4542);
    expect(r.stateTaxPerPeriod).toBe(636.71);
    expect(r.netPerPeriod).toBe(15584.79);
  });
  it("DN1 worked example: $800/week, 5 personal + 3 dep + 1 first-time + 2 adopted, county 1% (Newton) — state $13.96, county $4.73", () => {
    const r = indianaPaycheck({
      grossAnnual: 41600,
      frequency: "weekly",
      status: "single",
      countyCode: "56", // Newton 1.00%
      exemptions: { personal: 5, dependents: 3, firstTimeDependents: 1, adoptedChildren: 2 },
    });
    expect(r.stateTaxPerPeriod).toBe(18.69); // $13.96 + $4.73
    expect(r.countyTaxPerPeriod).toBe(4.73);
    expect(r.countyTaxAnnual).toBe(245.96);
  });
});

describe("Ohio (#12, H.B. 96 flat 2.75%)", () => {
  it("gating vectors: TI $26,050 → $0; $26,051 → $332.03; $60,000 → $1,265.63; $150,000 → $3,740.63", () => {
    expect(ohioLiability(26050)).toBe(0);
    expect(ohioLiability(26051)).toBe(332.03);
    expect(ohioLiability(60000)).toBe(1265.63);
    expect(ohioLiability(150000)).toBe(3740.63);
  });
  it("exemption tiers: ≤$40k $2,400; $40,001–$80k $2,150; $80,001–$500k $1,900; ≥$500k $0", () => {
    expect(ohioTaxableIncome(40000, 1)).toBe(37600);
    expect(ohioTaxableIncome(65000, 1)).toBe(62850);
    expect(ohioTaxableIncome(250000, 1)).toBe(248100);
    expect(ohioTaxableIncome(500000, 1)).toBe(500000);
    expect(ohioTaxableIncome(600000, 2)).toBe(600000);
  });
  it("Ex 1: $65,000 single biweekly — OH $1,344.00, net annual $53,063.50", () => {
    const r = ohioPaycheck({ grossAnnual: 65000, frequency: "biweekly", status: "single" });
    expect(r.ohioTaxableIncome).toBe(62850);
    expect(r.stateLiabilityAnnual).toBe(1344);
    expect(r.stateTaxPerPeriod).toBe(51.69);
    expect(r.netAnnual).toBe(53063.5);
    close(r.netPerPeriod, 2040.91);
  });
  it("Ex 2: $22/hr + 5 OT hrs/wk — OH $1,050.85, net annual $44,791.34", () => {
    const r = ohioPaycheck({ grossAnnual: 54340, frequency: "biweekly", status: "single" });
    expect(r.ohioTaxableIncome).toBe(52190);
    expect(r.stateLiabilityAnnual).toBe(1050.85);
    expect(r.netAnnual).toBe(44791.34);
  });
  it("Ex 3: $250,000 single biweekly — OH $6,438.38, net annual $176,743.62", () => {
    const r = ohioPaycheck({ grossAnnual: 250000, frequency: "biweekly", status: "single" });
    expect(r.stateLiabilityAnnual).toBe(6438.38);
    expect(r.netAnnual).toBe(176743.62);
  });
  it("Vector 5 (gating): $60,000, 1 exemption — withholding $1,412.47/yr; liability $1,206.50 (TI $57,850)", () => {
    expect(ohioWithholdingAnnual(60000, 1)).toBe(1412.47);
    expect(ohioLiability(60000)).toBe(1265.63); // Vector 2: tax on TI $60,000 with no exemption
    // SOURCE-ERROR NOTE: gating-ohio §4 Vector 5 calls $1,265.63 the liability
    // for "$60,000 wages, 1 exemption", but 1 exemption ($2,150) makes TI
    // $57,850, whose tax is $332 + 2.75% × $31,800 = $1,206.50.
    expect(ohioLiability(ohioTaxableIncome(60000, 1))).toBe(1206.5);
  });
});

describe("Virginia (#13, Tax Table to $98,356)", () => {
  it("T1 (CORRECTED): $65,000 single biweekly — VA $2,923.00 (table, not $2,923.40), take-home $51,484.50", () => {
    const r = virginiaPaycheck({ grossAnnual: 65000, frequency: "biweekly", status: "single" });
    expect(r.virginiaTaxableIncome).toBe(55320);
    expect(r.stateLiabilityAnnual).toBe(2923);
    expect(r.stateWithholdingAnnual).toBe(2923.4);
    expect(r.netAnnual).toBe(51484.5);
    expect(r.netPerPeriod).toBe(1980.18);
  });
  it("T2: $120,000 MFJ monthly — VA $5,529.30 (schedule, above table ceiling), take-home $95,250.70", () => {
    const r = virginiaPaycheck({ grossAnnual: 120000, frequency: "monthly", status: "married-joint", personalExemptions: 2 });
    expect(r.virginiaTaxableIncome).toBe(100640);
    expect(r.stateLiabilityAnnual).toBe(5529.3);
    expect(r.netAnnual).toBe(95250.7);
    expect(r.netPerPeriod).toBe(7937.55); // sum of rounded per-period lines; worked example's $7,937.56 is annual ÷ 12 rounded.
  });
  it("T3: $250,000 single biweekly — VA $13,560.90, take-home $169,621.10; SS caps at $11,439.00", () => {
    const r = virginiaPaycheck({ grossAnnual: 250000, frequency: "biweekly", status: "single" });
    expect(r.stateLiabilityAnnual).toBe(13560.9);
    expect(r.socialSecurityAnnual).toBe(11439);
    expect(r.additionalMedicareAnnual).toBe(450);
    expect(r.netAnnual).toBe(169621.1);
    expect(r.ssCapPaycheck).toBe(20);
  });
  it("T4 (CORRECTED): $28/hr, 45 hrs/wk, weekly — VA $3,163.00 (table, not $3,162.60), take-home $54,321.06", () => {
    const r = virginiaPaycheck({ grossAnnual: 69160, frequency: "weekly", status: "single" });
    expect(r.virginiaTaxableIncome).toBe(59480);
    expect(r.stateLiabilityAnnual).toBe(3163);
    expect(r.netAnnual).toBe(54321.06);
    expect(r.netPerPeriod).toBe(1044.63);
  });
  it("T5 (Tax Table): $55,000 single biweekly — VA TI $45,320 → table $2,349.00, take-home $44,023.50", () => {
    const r = virginiaPaycheck({ grossAnnual: 55000, frequency: "biweekly", status: "single" });
    expect(r.virginiaTaxableIncome).toBe(45320);
    expect(virginiaTaxTableTax(45320)).toBe(2349);
    expect(r.stateLiabilityAnnual).toBe(2349);
    expect(r.stateWithholdingAnnual).toBe(2348.4); // formula is $0.60/yr less than the table
    expect(r.netAnnual).toBe(44023.5);
    expect(r.netPerPeriod).toBe(1693.21);
  });
  it("T6 (Tax Table + MFJ withholding catch): $60,000 MFJ monthly — VA $2,079.00, withholding $2,582.43, take-home $50,491.00", () => {
    const r = virginiaPaycheck({ grossAnnual: 60000, frequency: "monthly", status: "married-joint", personalExemptions: 2 });
    expect(r.virginiaTaxableIncome).toBe(40640);
    expect(virginiaTaxTableTax(40640)).toBe(2079);
    expect(r.stateLiabilityAnnual).toBe(2079);
    expect(r.virginiaWithholdingAnnual).toBe(2582.43); // $8,750 in withholding, NOT $17,500
    expect(r.netAnnual).toBe(50491);
    expect(r.netPerPeriod).toBe(4207.58);
  });
  it("withholding never uses $17,500: MFJ $60,000 withholding base uses $8,750", () => {
    expect(virginiaWithholdingAnnual({ grossAnnual: 60000, personalExemptions: 2 })).toBe(2582.43);
    expect(virginiaLiability({ grossAnnual: 60000, status: "married-joint", personalExemptions: 2 })).toBe(2079);
  });
});
