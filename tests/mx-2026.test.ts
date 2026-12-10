import { describe, expect, it } from "vitest";
import { calculatePaycheck, type PaycheckInput } from "../src/lib/tax/engine";
import {
  aguinaldoMX,
  imssMonthly,
  isrAnnual,
  isrMonthly,
  isrQuincenal,
  isrWeekly,
  overtimePayMX,
  sbcDaily,
  subsidioForPeriod,
} from "../src/lib/tax/mx-2026";

const base: PaycheckInput = {
  countryCode: "MX",
  taxYear: 2026,
  filingStatus: "single",
  annualGross: 120000, // $10,000/month
  frequency: "monthly",
  mxMonth: 2,
};

describe("MX-1 — $10,000/month, monthly, February (research worked example)", () => {
  const r = calculatePaycheck(base);
  it("net is $9,554.10/month (ISR $193.37 after the subsidio, IMSS $252.53)", () => {
    expect(r.grossPerPeriod).toBe(10000);
    expect(r.netPerPeriod).toBe(9554.1);
    expect(r.mxIsrMonthly).toBe(193.37);
    expect(r.mxSubsidioMonthly).toBe(535.65);
    expect(r.mxImssMonthly).toBe(252.53);
  });
  it("SBC: factor 1.0493, monthly SBC $10,632.91 (the research file's own $10,632.90 intermediate is $0.01 low against its own inputs — the engine is formula-faithful)", () => {
    expect(r.mxSbcMonthly).toBe(10632.91);
    expect(r.mxSbcDaily).toBeCloseTo(349.77, 2);
  });
  it("aguinaldo: gross $5,000, exempt $3,519.30 (30 UMA), taxable $1,480.70, incremental tax $161.10, net $4,838.90", () => {
    expect(r.mxAguinaldoGrossAnnual).toBe(5000);
    expect(r.mxAguinaldoExemptAnnual).toBe(3519.3);
    expect(r.mxAguinaldoTaxableAnnual).toBe(1480.7);
    expect(r.mxAguinaldoIncrementalTaxAnnual).toBe(161.1);
    expect(r.mxAguinaldoNetAnnual).toBe(4838.9);
  });
  it("annual view: gross $125,000, net $119,488.10; the annual subsidio credit ($6,427.80) leaves a $0.08 refund — the monthly and annual tables differ by 8 cents", () => {
    expect(r.grossAnnual).toBe(125000);
    expect(r.netAnnual).toBe(119488.1);
    expect(r.mxSubsidioAnnualCredit).toBe(6427.8);
    expect(r.annualFederalLiability).toBe(2481.46);
    expect(r.mxRefundOrPayableAnnual).toBe(-0.08);
  });
  it("dataset is mx-2026.1", () => {
    expect(r.datasetVersion).toBe("mx-2026.1");
  });
});

describe("MX-2 — $20,000/month, monthly, February (research worked example)", () => {
  const r = calculatePaycheck({ ...base, annualGross: 240000 });
  it("net is $17,069.02/month (ISR $2,383.65, no subsidio — over the cliff, IMSS $547.33)", () => {
    expect(r.grossPerPeriod).toBe(20000);
    expect(r.netPerPeriod).toBe(17069.02);
    expect(r.mxIsrMonthly).toBe(2383.65);
    expect(r.mxSubsidioMonthly).toBe(0);
    expect(r.mxImssMonthly).toBe(547.33);
  });
  it("SBC: monthly SBC $21,265.81 (factor 1.0493, unrounded daily carried through — rounding the daily first would give $547.34, the Contable.app figure)", () => {
    expect(r.mxSbcMonthly).toBe(21265.81);
    expect(r.mxSbcDaily).toBeCloseTo(699.53, 2);
  });
  it("aguinaldo: gross $10,000, exempt $3,519.30, taxable $6,480.70, incremental tax $1,384.28, net $8,615.72", () => {
    expect(r.mxAguinaldoGrossAnnual).toBe(10000);
    expect(r.mxAguinaldoExemptAnnual).toBe(3519.3);
    expect(r.mxAguinaldoTaxableAnnual).toBe(6480.7);
    expect(r.mxAguinaldoIncrementalTaxAnnual).toBe(1384.28);
    expect(r.mxAguinaldoNetAnnual).toBe(8615.72);
  });
  it("annual view: gross $250,000, net $213,443.96; $0.11 payable on the annual return (monthly/annual table drift)", () => {
    expect(r.grossAnnual).toBe(250000);
    expect(r.netAnnual).toBe(213443.96);
    expect(r.mxSubsidioAnnualCredit).toBe(0);
    expect(r.annualFederalLiability).toBe(29988.19);
    expect(r.mxRefundOrPayableAnnual).toBe(0.11);
  });
});

describe("ISR tables — Anexo 8, transcribed from the DOF PDF itself", () => {
  it("monthly table: $0 → $0; $500 → $9.60; the row boundary is continuous ($844.59 and $844.60 both give $16.22)", () => {
    expect(isrMonthly(0).tax).toBe(0);
    expect(isrMonthly(500).tax).toBe(9.6);
    expect(isrMonthly(844.59).tax).toBe(16.22);
    expect(isrMonthly(844.6).tax).toBe(16.22);
  });
  it("monthly table: $10,000 → $729.02 and $20,000 → $2,383.65 (the MX-1 / MX-2 ISR before the subsidio)", () => {
    expect(isrMonthly(10000).tax).toBe(729.02);
    expect(isrMonthly(20000).tax).toBe(2383.65);
  });
  it("monthly table: $500,000 → $159,513.84 (top rate 35%)", () => {
    expect(isrMonthly(500000).tax).toBe(159513.84);
    expect(isrMonthly(500000).rate).toBe(0.35);
  });
  it("the quincenal table is NOT the monthly table halved: quincenal $5,000 → $366.91, not $729.02 ÷ 2 = $364.51", () => {
    expect(isrQuincenal(5000).tax).toBe(366.91);
    expect(isrQuincenal(5000).tax).not.toBe(isrMonthly(10000).tax / 2);
  });
  it("weekly table: $2,307.69 (a $10,000 monthly salary) → $168.43", () => {
    expect(isrWeekly(2307.69).tax).toBe(168.43);
  });
  it("annual table (art. 152): $120,000 → $8,748.16; $240,000 → $28,603.91", () => {
    expect(isrAnnual(120000).tax).toBe(8748.16);
    expect(isrAnnual(240000).tax).toBe(28603.91);
  });
});

describe("Subsidio para el empleo — a cliff, not a taper", () => {
  it("February–December: $535.65/month; January: $536.21 (15.59% of the UMA 2025)", () => {
    expect(subsidioForPeriod({ monthlyIncome: 10000, month: 2, frequency: "monthly" }).monthlyAmount).toBe(535.65);
    expect(subsidioForPeriod({ monthlyIncome: 10000, month: 1, frequency: "monthly" }).monthlyAmount).toBe(536.21);
  });
  it("per-period amounts are monthly ÷ 30.4 × days: quincenal $264.30, weekly $123.34", () => {
    expect(subsidioForPeriod({ monthlyIncome: 10000, month: 2, frequency: "semimonthly" }).perPeriodAmount).toBe(264.3);
    expect(subsidioForPeriod({ monthlyIncome: 10000, month: 2, frequency: "weekly" }).perPeriodAmount).toBe(123.34);
  });
  it("the cliff: $11,492.66 qualifies, $11,492.67 loses the whole amount", () => {
    expect(subsidioForPeriod({ monthlyIncome: 11492.66, month: 2, frequency: "monthly" }).eligible).toBe(true);
    expect(subsidioForPeriod({ monthlyIncome: 11492.67, month: 2, frequency: "monthly" }).eligible).toBe(false);
    expect(subsidioForPeriod({ monthlyIncome: 11492.67, month: 2, frequency: "monthly" }).perPeriodAmount).toBe(0);
  });
  it("January uses the 2025 UMA: the subsidio is $536.21, the UMA is $113.14/day — and the 3 UMA IMSS threshold is lower, so the 0.40% excess applies ($253.79 IMSS)", () => {
    const r = calculatePaycheck({ ...base, mxMonth: 1 });
    expect(r.mxSubsidioMonthly).toBe(536.21);
    expect(r.mxUmaDaily).toBe(113.14);
    expect(r.mxImssMonthly).toBe(253.79); // base $252.53 + 0.40% × ($10,632.91 − 3 × $113.14 × 30.4) = $1.26
    expect(r.netPerPeriod).toBe(9553.4); // 10,000 − (729.02 − 536.21) − 253.79
    expect(r.mxSubsidioAnnualCredit).toBe(6428.36); // 536.21 + 11 × 535.65
  });
});

describe("SBC and IMSS — 2.375% + 0.40% above 3 UMA, cap 25 UMA", () => {
  it("factor is computed, then rounded to 4 decimals: 1.0493 at minimum legal benefits (15 days aguinaldo, 12 vacation days, 25% prima)", () => {
    const s = sbcDaily({ monthlyGross: 20000 });
    expect(s.factor).toBe(1.0493);
    expect(s.monthlySbc).toBe(21265.81);
    expect(s.capped).toBe(false);
  });
  it("the 25 UMA cap binds at $100,000/month: SBC daily $2,932.75, monthly SBC $89,155.60, IMSS $2,431.28", () => {
    const s = sbcDaily({ monthlyGross: 100000 });
    expect(s.capped).toBe(true);
    expect(s.sbcDaily).toBe(2932.75);
    expect(s.monthlySbc).toBe(89155.6);
    const imss = imssMonthly({ monthlySbc: s.monthlySbc, sbcDaily: s.sbcDaily });
    expect(imss.base).toBe(2117.45);
    expect(imss.excess).toBe(313.83);
    expect(imss.employeeMonthly).toBe(2431.28);
  });
  it("no 0.40% excess below 3 UMA: MX-1 IMSS is the 2.375% base only ($252.53)", () => {
    const s = sbcDaily({ monthlyGross: 10000 });
    const imss = imssMonthly({ monthlySbc: s.monthlySbc, sbcDaily: s.sbcDaily });
    expect(imss.base).toBe(252.53);
    expect(imss.excess).toBe(0);
    expect(imss.employeeMonthly).toBe(252.53);
  });
  it("an SBC override is honoured: SBC daily $1,000 → monthly SBC $30,400, IMSS $800.81", () => {
    const r = calculatePaycheck({ ...base, annualGross: 240000, mxSbcDaily: 1000 });
    expect(r.mxSbcDaily).toBe(1000);
    expect(r.mxSbcMonthly).toBe(30400);
    expect(r.mxImssMonthly).toBe(800.81);
    expect(r.netPerPeriod).toBe(16815.54);
  });
});

describe("Overtime — 2026 LFT bands (first 9 h ×2, next ≤4 h ×3, hard stop 13 h)", () => {
  it("hourly rate is the daily salary ÷ 8: $41.67 on $10,000/month", () => {
    expect(overtimePayMX({ monthlySalary: 10000 }).hourlyRate).toBe(41.67);
  });
  it("9 h/week double → $3,250.26/month; 13 h/week (9 double + 4 triple) → $5,417.10/month", () => {
    expect(overtimePayMX({ monthlySalary: 10000, otHoursWeekly: 9 }).otPayMonthly).toBe(3250.26);
    const thirteen = overtimePayMX({ monthlySalary: 10000, otHoursWeekly: 13 });
    expect(thirteen.doubleHoursWeekly).toBe(9);
    expect(thirteen.tripleHoursWeekly).toBe(4);
    expect(thirteen.excessHoursWeekly).toBe(0);
    expect(thirteen.otPayMonthly).toBe(5417.1);
  });
  it("15 h/week: 2 hours are NOT priced (over the 13 h hard stop) and the pay is the same as 13 h", () => {
    const fifteen = overtimePayMX({ monthlySalary: 10000, otHoursWeekly: 15 });
    expect(fifteen.excessHoursWeekly).toBe(2);
    expect(fifteen.otPayMonthly).toBe(5417.1);
  });
  it("Sunday premium +25% (prima dominical): 8 Sunday hours/week → $361.14/month", () => {
    expect(overtimePayMX({ monthlySalary: 10000, sundayHoursWeekly: 8 }).sundayPremiumMonthly).toBe(361.14);
  });
  it("rest-day / holiday double pay: 8 hours/week → $2,889.12/month", () => {
    expect(overtimePayMX({ monthlySalary: 10000, restDayHoursWeekly: 8 }).restDayPayMonthly).toBe(2889.12);
  });
  it("in the adapter: $10,000 + 9 h/week OT → monthly gross $13,250.26, ISR $1,116.04 (no subsidio — over the cliff), net $11,881.69", () => {
    const r = calculatePaycheck({ ...base, mxOtHoursWeekly: 9 });
    expect(r.mxOtPayMonthly).toBe(3250.26);
    expect(r.grossPerPeriod).toBe(13250.26);
    expect(r.mxIsrMonthly).toBe(1116.04);
    expect(r.mxSubsidioMonthly).toBe(0);
    expect(r.netPerPeriod).toBe(11881.69);
  });
});

describe("Aguinaldo — min. 15 days, exempt up to 30 UMA ($3,519.30)", () => {
  it("$20,000/month, 15 days, 12 months: gross $10,000, exempt $3,519.30, taxable $6,480.70", () => {
    const a = aguinaldoMX({ monthlySalary: 20000, days: 15, monthsWorked: 12 });
    expect(a.gross).toBe(10000);
    expect(a.exempt).toBe(3519.3);
    expect(a.taxable).toBe(6480.7);
  });
  it("6 months worked: proportional — gross $5,000, taxable $1,480.70", () => {
    const a = aguinaldoMX({ monthlySalary: 20000, days: 15, monthsWorked: 6 });
    expect(a.gross).toBe(5000);
    expect(a.taxable).toBe(1480.7);
  });
  it("days below 15 are clamped to the 15-day legal minimum", () => {
    const a = aguinaldoMX({ monthlySalary: 10000, days: 10, monthsWorked: 12 });
    expect(a.days).toBe(15);
    expect(a.gross).toBe(5000);
  });
  it("the aguinaldo toggle off: no aguinaldo in the annual view", () => {
    const r = calculatePaycheck({ ...base, mxIncludeAguinaldo: false });
    expect(r.mxAguinaldoGrossAnnual).toBe(0);
    expect(r.grossAnnual).toBe(120000);
    expect(r.netAnnual).toBe(114649.2); // 12 × 9,554.10
  });
});

describe("Minimum-wage exemption — ISR $0 and employee IMSS $0 when the minimum wage is the ONLY income", () => {
  it("general zone $9,582.47/month: net = gross, exempt flag set, aguinaldo untaxed (no tax payable is determined in the ajuste anual, LISR art. 96)", () => {
    const r = calculatePaycheck({ ...base, annualGross: 9582.47 * 12 });
    expect(r.mxMinimumWageExempt).toBe(true);
    expect(r.mxIsrMonthly).toBe(0);
    expect(r.mxImssMonthly).toBe(0);
    expect(r.netPerPeriod).toBe(9582.47);
    expect(r.mxAguinaldoIncrementalTaxAnnual).toBe(0);
    expect(r.mxAguinaldoNetAnnual).toBe(4791.24);
    expect(r.mxRefundOrPayableAnnual).toBe(0);
  });
  it("ZLFN $13,409.80/month: exempt as well (the table ISR would have been $1,141.56)", () => {
    const r = calculatePaycheck({ ...base, annualGross: 13409.8 * 12, mxZone: "zlfm" });
    expect(r.mxMinimumWageExempt).toBe(true);
    expect(r.mxIsrMonthly).toBe(0);
    expect(r.mxImssMonthly).toBe(0);
    expect(r.netPerPeriod).toBe(13409.8);
  });
  it("any overtime breaks the exemption: minimum wage + 5 h/week OT → ISR $336.19 (after the subsidio), IMSS $241.99 (SBC $10,188.95 on the $9,582.47 salary), net $10,734.59", () => {
    const r = calculatePaycheck({ ...base, annualGross: 9582.47 * 12, mxOtHoursWeekly: 5 });
    expect(r.mxMinimumWageExempt).toBe(false);
    expect(r.mxOtPayMonthly).toBe(1730.3);
    expect(r.grossPerPeriod).toBe(11312.77);
    expect(r.mxIsrMonthly).toBe(336.19);
    expect(r.mxSbcMonthly).toBe(10188.95);
    expect(r.mxImssMonthly).toBe(241.99);
    expect(r.netPerPeriod).toBe(10734.59);
  });
  it("below the minimum wage: warned, not exempt (the exemption needs exactly the minimum wage)", () => {
    const r = calculatePaycheck({ ...base, annualGross: 9000 * 12 });
    expect(r.mxMinimumWageExempt).toBe(false);
    expect(r.warnings.some((w) => w.includes("below the 2026 minimum wage"))).toBe(true);
  });
});

describe("Pay frequencies — each uses its own Anexo 8 table", () => {
  it("quincenal MX-1: net $4,771.12 per quincena — NOT half the monthly net ($4,777.05)", () => {
    const r = calculatePaycheck({ ...base, frequency: "semimonthly" });
    expect(r.netPerPeriod).toBe(4771.12);
    expect(r.netPerPeriod).not.toBe(9554.1 / 2);
    expect(r.mxIsrMonthly).toBe(205.22);
    expect(r.mxSubsidioMonthly).toBe(528.6);
    expect(r.mxRefundOrPayableAnnual).toBe(-57.68);
  });
  it("weekly MX-1: net $2,204.32 per week", () => {
    const r = calculatePaycheck({ ...base, frequency: "weekly" });
    expect(r.grossPerPeriod).toBe(2307.69);
    expect(r.netPerPeriod).toBe(2204.32);
  });
  it("catorcenal (biweekly) and four-weekly throw — no Anexo 8 14-day table exists", () => {
    expect(() => calculatePaycheck({ ...base, frequency: "biweekly" })).toThrow(/not a Mexico pay frequency/);
    expect(() => calculatePaycheck({ ...base, frequency: "four-weekly" })).toThrow(/not a Mexico pay frequency/);
  });
  it("a non-2026 tax year throws", () => {
    expect(() => calculatePaycheck({ ...base, taxYear: 2025 })).toThrow(/supports tax year 2026 only/);
  });
});
