/**
 * US overtime tests — worked-example vectors from usa-50 packages
 * #08 (overtime), #39 (weighted-average overtime) and #37 (California
 * overtime), worked-examples.md, dataset v2026.1, verified 2026-12-10.
 * All figures are exact-to-cent; money math is cent-safe (roundToCents).
 */
import { describe, expect, it } from "vitest";
import { roundToCents } from "../src/lib/money";
import {
  weightedAverageOvertime,
  californiaOvertime,
  salaryToRegularRate,
  caAnnualLiability,
  caSDI,
  caSupplementalWithholding,
  federalSupplementalWithholding,
  overtimeTakeHome,
  CA_TAX_TABLE_FOOTNOTE,
} from "../src/lib/tax/us-overtime";
import { federalWithholding, ficaForPeriod } from "../src/lib/tax/us-2026";

const close = (a: number, b: number, tol = 0.005) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);

// ------------------------------------------------------------- #08 federal ---

describe("#08 Example 1 — single rate, 10 OT hours ($25, 50 hrs)", () => {
  it("gross $1,375.00; withholding $132.69; SS $85.25; Medicare $19.94; net $1,137.12; premium $125.00", () => {
    const w = weightedAverageOvertime([{ hours: 50, rate: 25 }]);
    expect(w.regularRate).toBe(25);
    expect(w.straightTotal).toBe(1250);
    expect(w.overtimeHours).toBe(10);
    expect(w.premium).toBe(125);
    expect(w.gross).toBe(1375);
    const th = overtimeTakeHome({ grossPeriod: w.gross, frequency: "weekly", status: "single" });
    expect(th.annualisedGross).toBe(71500);
    expect(th.adjustedAnnualWage).toBe(62900);
    expect(th.annualFederalWithholding).toBe(6900);
    expect(th.federalWithholding).toBe(132.69);
    expect(th.socialSecurity).toBe(85.25);
    expect(th.medicare).toBe(19.94);
    expect(th.ficaTotal).toBe(105.19);
    expect(th.net).toBe(1137.12);
  });
});

describe("#08 Example 2 — two rates + $100 nondiscretionary bonus (weighted average)", () => {
  it("regular rate $26.00; premium $130.00; gross $1,430.00; withholding $144.79; SS $88.66; Medicare $20.74; net $1,175.81", () => {
    const w = weightedAverageOvertime(
      [
        { label: "Job A", hours: 30, rate: 20 },
        { label: "Job B", hours: 20, rate: 30 },
      ],
      100,
    );
    expect(w.straightTotal).toBe(1300);
    expect(w.totalHours).toBe(50);
    expect(w.regularRate).toBe(26);
    expect(w.premium).toBe(130);
    expect(w.gross).toBe(1430);
    const th = overtimeTakeHome({ grossPeriod: w.gross, frequency: "weekly", status: "single" });
    expect(th.adjustedAnnualWage).toBe(65760);
    expect(th.annualFederalWithholding).toBe(7529.2);
    expect(th.federalWithholding).toBe(144.79);
    expect(th.socialSecurity).toBe(88.66);
    expect(th.medicare).toBe(20.74);
    expect(th.net).toBe(1175.81);
  });
  it("comparison strip (spec #39 §6 step 8: 0.5× the rate, on straight-time earnings): highest-rate total $1,450.00, lowest-rate $1,400.00 — not the #08 full-1.5× naive ($1,750/$1,600, which adds 1.5× on top of straight time already in the total)", () => {
    const w = weightedAverageOvertime(
      [
        { hours: 30, rate: 20 },
        { hours: 20, rate: 30 },
      ],
      100,
    );
    expect(w.comparison.highest.premium).toBe(150);
    expect(w.comparison.highest.total).toBe(1450);
    expect(w.comparison.lowest.premium).toBe(100);
    expect(w.comparison.lowest.total).toBe(1400);
    const noBonus = weightedAverageOvertime([
      { hours: 30, rate: 20 },
      { hours: 20, rate: 30 },
    ]);
    // NOTE: worked-examples.md #08 Ex. 2 says the bonus-ignored naive gross
    // is $1,420.00, but that is an arithmetic slip in the package: straight
    // pay without the bonus is $1,200.00 and the premium is $120.00, so the
    // correct naive total is $1,320.00. The engine follows the arithmetic.
    expect(noBonus.gross).toBe(1320);
  });
});

describe("#08 Example 3 — California illustration ($30, 13-hr day + 4×8 hrs)", () => {
  it("CA gross $1,440.00 (40 straight / 4 at 1.5× / 1 at 2×); federal-only $1,425.00; withholding $146.99; SS $89.28; Medicare $20.88; net $1,182.85", () => {
    const ca = californiaOvertime(30, [13, 8, 8, 8, 8, 0, 0]);
    expect(ca.regularHours).toBe(40);
    expect(ca.overtimeHours).toBe(4);
    expect(ca.doubleTimeHours).toBe(1);
    expect(ca.gross).toBe(1440);
    expect(ca.federalGross).toBe(1425);
    expect(ca.californiaDifference).toBe(15);
    expect(ca.flsaPremium).toBe(75);
    const th = overtimeTakeHome({ grossPeriod: ca.gross, frequency: "weekly", status: "single" });
    expect(th.federalWithholding).toBe(146.99);
    expect(th.socialSecurity).toBe(89.28);
    expect(th.medicare).toBe(20.88);
    expect(th.net).toBe(1182.85);
  });
});

describe("#08 boundaries", () => {
  it("exactly 40 hours: no overtime, no premium", () => {
    const w = weightedAverageOvertime([{ hours: 40, rate: 25 }]);
    expect(w.overtimeHours).toBe(0);
    expect(w.premium).toBe(0);
    expect(w.gross).toBe(1000);
  });
  it("under 40 hours (35 hrs): no overtime", () => {
    const w = weightedAverageOvertime([{ hours: 35, rate: 25 }]);
    expect(w.overtimeHours).toBe(0);
    expect(w.gross).toBe(875);
  });
  it("total hours over 168 rejected", () => {
    expect(() => weightedAverageOvertime([{ hours: 169, rate: 25 }])).toThrow("168 hours");
  });
  it("zero hours rejected, not shown as $0.00", () => {
    expect(() => weightedAverageOvertime([{ hours: 0, rate: 25 }])).toThrow();
  });
  it("Social Security stops at the $184,500 wage base (YTD-aware)", () => {
    const fica = ficaForPeriod({ grossPeriod: 1375, ytdWagesBefore: 184000 });
    expect(fica.socialSecurity).toBe(31); // only $500 of wages left under the base
    expect(fica.medicare).toBe(19.94);
  });
});

// ------------------------------------------------------- #39 weighted avg ---

describe("#39 Vector 1 — two rates, 48 hrs (30 @ $20 + 18 @ $15)", () => {
  it("regular rate $18.125; premium $72.50; gross $942.50", () => {
    const w = weightedAverageOvertime([
      { label: "Warehouse", hours: 30, rate: 20 },
      { label: "Retail floor", hours: 18, rate: 15 },
    ]);
    expect(w.straightTotal).toBe(870);
    expect(w.totalHours).toBe(48);
    expect(w.overtimeHours).toBe(8);
    expect(w.regularRate).toBe(18.125);
    expect(w.regularRateDisplay).toBe(18.13);
    expect(w.premium).toBe(72.5);
    expect(w.gross).toBe(942.5);
    // Simple average ($17.50) is wrong.
    expect(w.comparison.simpleAverage.rate).toBe(17.5);
    expect(w.comparison.simpleAverage.total).toBe(940);
  });
  it("Vector 1b — withholding $71.18 (cent figure; $71 rounded per Pub. 15-T); SS $58.44; Medicare $13.67; net $799.39 on the rounded figure", () => {
    const th = overtimeTakeHome({ grossPeriod: 942.5, frequency: "weekly", status: "single" });
    expect(th.annualisedGross).toBe(49010);
    expect(th.adjustedAnnualWage).toBe(40410);
    expect(th.annualFederalWithholding).toBe(3701.2);
    expect(th.federalWithholding).toBe(71.18);
    expect(Math.round(th.federalWithholding)).toBe(71);
    expect(th.socialSecurity).toBe(58.44);
    expect(th.medicare).toBe(13.67);
    expect(roundToCents(942.5 - 71 - 58.44 - 13.67)).toBe(799.39);
  });
});

describe("#39 Vector 2 — regulation example, 52.5 hrs (44.5 @ $10 + 8 @ $8)", () => {
  it("premium $60.60 and gross $569.60 — exact arithmetic, NOT TWC's rounded $60.63/$569.63", () => {
    const w = weightedAverageOvertime([
      { hours: 44.5, rate: 10 },
      { hours: 8, rate: 8 },
    ]);
    expect(w.straightTotal).toBe(509);
    expect(w.totalHours).toBe(52.5);
    expect(w.overtimeHours).toBe(12.5);
    close(w.regularRate, 9.695238, 0.000001);
    expect(w.regularRateDisplay).toBe(9.7);
    expect(w.premium).toBe(60.6);
    expect(w.gross).toBe(569.6);
  });
});

describe("#39 Vector 3 — three rates, 50 hrs (20 @ $22 + 15 @ $18 + 15 @ $26)", () => {
  it("regular rate $22.00; premium $110.00; gross $1,210.00", () => {
    const w = weightedAverageOvertime([
      { hours: 20, rate: 22 },
      { hours: 15, rate: 18 },
      { hours: 15, rate: 26 },
    ]);
    expect(w.regularRate).toBe(22);
    expect(w.premium).toBe(110);
    expect(w.gross).toBe(1210);
    expect(w.comparison.highest.premium).toBe(130);
    expect(w.comparison.lowest.premium).toBe(90);
  });
});

describe("#39 boundaries N1–N7", () => {
  it("N1: 35 hrs, no overtime — premium $0, total $650.00, rate $18.5714…", () => {
    const w = weightedAverageOvertime([
      { hours: 25, rate: 20 },
      { hours: 10, rate: 15 },
    ]);
    expect(w.overtimeHours).toBe(0);
    expect(w.premium).toBe(0);
    expect(w.gross).toBe(650);
    close(w.regularRate, 18.571428, 0.000001);
  });
  it("N2: one rate only matches the single-rate calculator ($950.00)", () => {
    const w = weightedAverageOvertime([{ hours: 45, rate: 20 }]);
    expect(w.regularRate).toBe(20);
    expect(w.premium).toBe(50);
    expect(w.gross).toBe(950);
  });
  it("N3: all rates equal — weighted average is that rate", () => {
    const w = weightedAverageOvertime([
      { hours: 25, rate: 18 },
      { hours: 20, rate: 18 },
    ]);
    expect(w.regularRate).toBe(18);
  });
  it("N4: a 0-hour line is ignored", () => {
    const w = weightedAverageOvertime([
      { hours: 30, rate: 20 },
      { hours: 0, rate: 99 },
      { hours: 18, rate: 15 },
    ]);
    expect(w.gross).toBe(942.5);
  });
  it("N5: total hours 0 throws (no divide-by-zero, no $0.00 result)", () => {
    expect(() => weightedAverageOvertime([])).toThrow();
  });
});

// ------------------------------------------------------------ #37 California ---

describe("#37 Example 1 — one 13-hour day ($20; Mon 13 hrs, Tue–Fri 8 hrs)", () => {
  it("regular 40 hrs $800.00; OT 4 hrs $120.00; DT 1 hr $40.00; gross $960.00; federal-only $950.00; FICA $59.52/$13.92", () => {
    const ca = californiaOvertime(20, [13, 8, 8, 8, 8, 0, 0]);
    expect(ca.regularHours).toBe(40);
    expect(ca.overtimeHours).toBe(4);
    expect(ca.doubleTimeHours).toBe(1);
    expect(ca.regularPay).toBe(800);
    expect(ca.overtimePay).toBe(120);
    expect(ca.doubleTimePay).toBe(40);
    expect(ca.gross).toBe(960);
    expect(ca.federalGross).toBe(950);
    expect(ca.californiaDifference).toBe(10);
    expect(ca.days[0].dayPay).toBe(320);
    const fica = ficaForPeriod({ grossPeriod: ca.gross, ytdWagesBefore: 0 });
    expect(fica.socialSecurity).toBe(59.52);
    expect(fica.medicare).toBe(13.92);
    expect(fica.total).toBe(73.44);
  });
});

describe("#37 Example 2 — seven consecutive days ($25; 6×8 hrs + 10 hrs on day 7)", () => {
  it("regular 40 hrs $1,000.00; OT 16 hrs $600.00; DT 2 hrs $100.00; gross $1,700.00; federal-only $1,675.00", () => {
    const ca = californiaOvertime(25, [8, 8, 8, 8, 8, 8, 10]);
    expect(ca.seventhDayIndex).toBe(6);
    expect(ca.regularHours).toBe(40);
    expect(ca.overtimeHours).toBe(16);
    expect(ca.doubleTimeHours).toBe(2);
    expect(ca.gross).toBe(1700);
    expect(ca.federalGross).toBe(1675);
    expect(ca.californiaDifference).toBe(25);
    expect(ca.days[6].dayPay).toBe(400);
  });
  it("7th day of exactly 8 hours: gross $1,600.00, no double time", () => {
    const ca = californiaOvertime(25, [8, 8, 8, 8, 8, 8, 8]);
    expect(ca.doubleTimeHours).toBe(0);
    expect(ca.gross).toBe(1600);
  });
});

describe("#37 Example 3 — short week, daily overtime only ($30; 4×10 hrs)", () => {
  it("regular 32 hrs $960.00; OT 8 hrs $360.00; DT $0; gross $1,320.00; federal-only $1,200.00; FLSA premium $0 (CA-only premium $120.00 does not qualify)", () => {
    const ca = californiaOvertime(30, [10, 10, 10, 10, 0, 0, 0]);
    expect(ca.regularHours).toBe(32);
    expect(ca.overtimeHours).toBe(8);
    expect(ca.doubleTimeHours).toBe(0);
    expect(ca.gross).toBe(1320);
    expect(ca.federalGross).toBe(1200);
    expect(ca.californiaDifference).toBe(120);
    expect(ca.flsaPremium).toBe(0);
    expect(ca.caOnlyPremium).toBe(120);
  });
});

describe("#37 Example 4 — salaried nonexempt worker ($5,200/month; 13 + 4×8 hrs)", () => {
  it("regular rate $30.00/hr; gross $1,440.00", () => {
    expect(salaryToRegularRate(5200)).toBe(30);
    const ca = californiaOvertime(30, [13, 8, 8, 8, 8, 0, 0]);
    expect(ca.gross).toBe(1440);
    expect(ca.regularPay).toBe(1200);
    expect(ca.totalPremium).toBe(90);
  });
});

describe("#37 §4 arithmetic checks", () => {
  it("12-hour day, no double time: gross $920.00", () => {
    const ca = californiaOvertime(20, [12, 8, 8, 8, 8, 0, 0]);
    expect(ca.doubleTimeHours).toBe(0);
    expect(ca.gross).toBe(920);
  });
  it("14-hour day: DT 2 hrs; gross $1,000.00", () => {
    const ca = californiaOvertime(20, [14, 8, 8, 8, 8, 0, 0]);
    expect(ca.doubleTimeHours).toBe(2);
    expect(ca.gross).toBe(1000);
  });
  it("exactly 5×8 hrs: gross $1,000.00, no OT/DT", () => {
    const ca = californiaOvertime(25, [8, 8, 8, 8, 8, 0, 0]);
    expect(ca.gross).toBe(1000);
    expect(ca.overtimeHours).toBe(0);
    expect(ca.doubleTimeHours).toBe(0);
  });
  it("paid holiday not worked (DIR Q7): 32 hrs worked, gross $640.00, no overtime", () => {
    const ca = californiaOvertime(20, [8, 8, 8, 8, 0, 0, 0]);
    expect(ca.totalHours).toBe(32);
    expect(ca.gross).toBe(640);
    expect(ca.overtimeHours).toBe(0);
  });
  it("minimum wage $16.90, 5×8 hrs: gross $676.00", () => {
    const ca = californiaOvertime(16.9, [8, 8, 8, 8, 8, 0, 0]);
    expect(ca.gross).toBe(676);
  });
  it("DIR weighted-average check: 32 hrs × $11 + 10 hrs × $9 → $10.52 regular rate", () => {
    const w = weightedAverageOvertime([
      { hours: 32, rate: 11 },
      { hours: 10, rate: 9 },
    ]);
    expect(w.straightTotal).toBe(442);
    close(w.regularRate, 10.52381, 0.00001);
    expect(w.regularRateDisplay).toBe(10.52);
  });
  it("0.25-hour case is cent-safe: 8.25 hrs at $19.99", () => {
    const ca = californiaOvertime(19.99, [8.25, 8, 8, 8, 8, 0, 0]);
    expect(ca.regularPay).toBe(799.6);
    expect(ca.overtimePay).toBe(7.5);
    expect(ca.gross).toBe(807.1);
  });
});

// ------------------------------------------------- #37 CA state-tax figures ---

describe("#37 CA state tax — FTB schedules (#42 vectors, verification 04 §3)", () => {
  it("Vector 1 single $80,000: CA liability $3,065.12; SDI $1,040.00", () => {
    const ca = caAnnualLiability({ grossAnnual: 80000, status: "single" });
    expect(ca.taxableIncome).toBe(74100);
    expect(ca.liability).toBe(3065.12);
    expect(ca.usesTaxTableFootnote).toBe(true);
    expect(caSDI(80000)).toBe(1040);
  });
  it("Vector 2 MFJ $150,000: CA liability $5,330.24; SDI $1,950.00", () => {
    const ca = caAnnualLiability({ grossAnnual: 150000, status: "married-joint" });
    expect(ca.taxableIncome).toBe(138200);
    expect(ca.liability).toBe(5330.24);
    expect(ca.usesTaxTableFootnote).toBe(false);
    expect(caSDI(150000)).toBe(1950);
  });
  it("Vector 3 single $250,000: CA liability $18,860.86; SDI $3,250.00", () => {
    const ca = caAnnualLiability({ grossAnnual: 250000, status: "single" });
    expect(ca.liability).toBe(18860.86);
    expect(caSDI(250000)).toBe(3250);
  });
  it("SDI on Example 1 gross $960.00 is $12.48", () => {
    expect(caSDI(960)).toBe(12.48);
  });
  it("FTB Tax Table footnote text is the mandatory wording", () => {
    expect(CA_TAX_TABLE_FOOTNOTE).toContain("FTB Tax Table");
  });
});

describe("separately-paid overtime withholding — 6.6%, NOT 10.23%", () => {
  it("CA: overtime paid separately withholds 6.6% ($66.00 on $1,000)", () => {
    const r = caSupplementalWithholding(1000, "overtime");
    expect(r.rate).toBe(0.066);
    expect(r.withholding).toBe(66);
  });
  it("CA: bonuses/stock only withhold 10.23% ($102.30 on $1,000) — never shown as an overtime rate", () => {
    const r = caSupplementalWithholding(1000, "bonus");
    expect(r.rate).toBe(0.1023);
    expect(r.withholding).toBe(102.3);
  });
  it("Federal: separately-paid supplemental wages withhold 22% ($220.00 on $1,000)", () => {
    const r = federalSupplementalWithholding(1000);
    expect(r.rate).toBe(0.22);
    expect(r.withholding).toBe(220);
  });
  it("Step 2 checkbox: engine uses the separate Step 2 checkbox tables (exact lookup, not an approximation)", () => {
    const th = overtimeTakeHome({ grossPeriod: 942.5, frequency: "weekly", status: "single", step2Checked: true });
    expect(th.step2Approximation).toBe(false);
    // Step 2 tables are narrower, so withholding is higher than the standard-table figure ($71.18).
    expect(th.federalWithholding).toBeGreaterThan(71.18);
    const std = federalWithholding({ annualTaxableWages: 49010, status: "single", frequency: "weekly" });
    expect(std.step2Approximation).toBe(false);
  });
});
