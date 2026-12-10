/**
 * Canada 2026 tax-engine tests.
 * Fixtures are the worked reference examples in
 * ~/workspace/ceruv/research/countries/ca.md §9, verified against CRA
 * (current-year rates page, T4032-ON, T4127), ESDC/CRA CPP and EI
 * maximums. Cross-check any Ceruv result against CRA's Payroll
 * Deductions Online Calculator (PDOC).
 *
 * Rounding: per-paycheque figures are rounded to the cent. With no
 * year-to-date wages every paycheque is identical, so the per-period net
 * is the annual net divided by the periods (exact). Per-period line
 * items are rounded independently and can sum to $0.01–$0.02 off the
 * net — the same documented drift as the US engine.
 */
import { describe, expect, it } from "vitest";
import { roundToCents } from "../src/lib/money";
import {
  annualFederalLiabilityCA,
  bpaForNetIncome,
  BPA_MAX_2026,
  BPA_MIN_2026,
  cppAnnual,
  cppCapPaycheckIndex,
  cppForPeriod,
  cpp2CapPaycheckIndex,
  eiAnnual,
  eiCapPaycheckIndex,
  eiForPeriod,
  federalOvertimePay,
  federalTaxWithholding,
  FEDERAL_BRACKETS_2026,
  ontarioHealthPremium,
  ontarioOvertimePay,
  ontarioSurtax,
  ontarioTax,
  ONTARIO_BRACKETS_2026,
  progressiveTaxCA,
} from "../src/lib/tax/ca-2026";
import { calculatePaycheck } from "../src/lib/tax/engine";

const close = (a: number, b: number, tol = 0.02) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);

const caInput = (annualGross: number, provinceCode?: string) => ({
  countryCode: "CA" as const,
  taxYear: 2026,
  filingStatus: "single" as const, // Canada has no filing status; the CA adapter ignores this.
  annualGross,
  frequency: "biweekly" as const,
  provinceCode,
  td1ClaimCode: 1 as const,
});

describe("federal brackets — progressive tax at the thresholds (CRA rates page)", () => {
  it("taxable $58,523 -> $8,193.22; $117,045 -> $20,190.23", () => {
    expect(progressiveTaxCA(58523, FEDERAL_BRACKETS_2026)).toBe(8193.22);
    expect(progressiveTaxCA(117045, FEDERAL_BRACKETS_2026)).toBe(20190.23);
  });
  it("taxable $181,440 -> $36,932.93; $258,482 -> $59,275.11", () => {
    expect(progressiveTaxCA(181440, FEDERAL_BRACKETS_2026)).toBe(36932.93);
    expect(progressiveTaxCA(258482, FEDERAL_BRACKETS_2026)).toBe(59275.11);
  });
  it("lowest federal rate is 14% for 2026 (down from 15% in 2024)", () => {
    expect(FEDERAL_BRACKETS_2026[0].rate).toBe(0.14);
  });
});

describe("basic personal amount (TD1)", () => {
  it("max $16,452 up to $181,440; min $14,829 at/above $258,482", () => {
    expect(bpaForNetIncome(100000)).toEqual({ bpa: BPA_MAX_2026, phaseOutApproximate: false });
    expect(bpaForNetIncome(181440)).toEqual({ bpa: 16452, phaseOutApproximate: false });
    expect(bpaForNetIncome(258482)).toEqual({ bpa: BPA_MIN_2026, phaseOutApproximate: false });
    expect(bpaForNetIncome(300000)).toEqual({ bpa: 14829, phaseOutApproximate: false });
  });
  it("between the endpoints the BPA is a linear interpolation, flagged approximate", () => {
    const mid = bpaForNetIncome(219961); // midpoint of $181,440–$258,482
    expect(mid.phaseOutApproximate).toBe(true);
    expect(mid.bpa).toBeCloseTo((16452 + 14829) / 2, 2);
  });
});

describe("CPP / CPP2 — annual maximums", () => {
  it("$60,000: base $2,796.75 + first additional $565.00, CPP2 $0", () => {
    const c = cppAnnual(60000);
    expect(c.base).toBe(2796.75);
    expect(c.firstAdditional).toBe(565);
    expect(c.cpp2).toBe(0);
    expect(c.total).toBe(3361.75);
    expect(c.enhanced).toBe(565);
  });
  it("$120,000: base $3,519.45 + first additional $711.00 + CPP2 $416.00 = $4,646.45", () => {
    const c = cppAnnual(120000);
    expect(c.base).toBe(3519.45);
    expect(c.firstAdditional).toBe(711);
    expect(c.cpp2).toBe(416);
    expect(c.total).toBe(4646.45);
    expect(c.enhanced).toBe(1127);
  });
  it("caps: $74,600 -> $4,230.45 (no CPP2); $85,000 and above -> $4,646.45", () => {
    expect(cppAnnual(74600).total).toBe(4230.45);
    expect(cppAnnual(74600).cpp2).toBe(0);
    expect(cppAnnual(85000).total).toBe(4646.45);
    expect(cppAnnual(200000).total).toBe(4646.45);
  });
});

describe("CPP / EI — per-period caps (YTD-aware)", () => {
  it("CPP stops once the YMPE is reached; CPP2 stops at the YAMPE", () => {
    const afterCppCap = cppForPeriod({ grossPeriod: 4615.38, ytdWagesBefore: 74600, frequency: "biweekly" });
    expect(afterCppCap.base).toBe(0);
    expect(afterCppCap.firstAdditional).toBe(0);
    const afterCpp2Cap = cppForPeriod({ grossPeriod: 4615.38, ytdWagesBefore: 85000, frequency: "biweekly" });
    expect(afterCpp2Cap.cpp2).toBe(0);
    expect(afterCpp2Cap.total).toBe(0);
  });
  it("EI stops once insurable earnings reach $68,900", () => {
    expect(eiForPeriod({ grossPeriod: 4615.38, ytdWagesBefore: 68900 })).toBe(0);
    close(eiForPeriod({ grossPeriod: 4615.38, ytdWagesBefore: 65000 }), 0.0163 * 3900);
  });
  it("cap paycheques for $120,000 biweekly: CPP #16, CPP2 #19, EI #15", () => {
    const args = { grossPerPeriod: 4615.38, periodsPerYear: 26 };
    // CPP cap is pensionable-earnings based (per-period exemption spread
    // over the periods): 15 x $266.61 = $3,999.15, so the $4,230.45
    // maximum is reached in paycheque #16 — not #17 as wages alone suggest.
    expect(cppCapPaycheckIndex(args)).toBe(16);
    expect(cpp2CapPaycheckIndex(args)).toBe(19);
    expect(eiCapPaycheckIndex(args)).toBe(15);
  });
});

describe("EI — annual maximums", () => {
  it("$60,000 -> $978.00; $68,900 -> $1,123.07; above the MIE stays $1,123.07", () => {
    expect(eiAnnual(60000)).toBe(978);
    expect(eiAnnual(68900)).toBe(1123.07);
    expect(eiAnnual(120000)).toBe(1123.07);
  });
});

describe("Ontario — surtax and health premium", () => {
  it("surtax: $0 at $5,818; 20% of the excess above it; 20% + 36% above $7,446", () => {
    expect(ontarioSurtax(5000)).toBe(0);
    expect(ontarioSurtax(5818)).toBe(0);
    expect(ontarioSurtax(6000)).toBe(36.4);
    expect(ontarioSurtax(7999.84)).toBe(635.75);
  });
  it("health premium bands: $0 / $300 / $450 / $600 / $750 / $900", () => {
    expect(ontarioHealthPremium(15000)).toBe(0);
    expect(ontarioHealthPremium(25000)).toBe(300);
    expect(ontarioHealthPremium(40000)).toBe(450);
    expect(ontarioHealthPremium(60000)).toBe(600);
    expect(ontarioHealthPremium(100000)).toBe(750);
    expect(ontarioHealthPremium(250000)).toBe(900);
  });
  it("tax reduction: small tax is wiped out; mid tax is partly reduced; large tax gets $0", () => {
    // A = $15,000: basic $56.11, OHP $0, tax before reduction $56.11 < $600
    // -> reduction $56.11, total $0.
    const low = ontarioTax({ annualizedTaxableIncome: 15000, baseCpp: 700, ei: 200, dependantsUnder18: 0 });
    expect(low.basicTax).toBe(56.11);
    expect(low.taxReduction).toBe(56.11);
    expect(low.total).toBe(0);
    // A = $22,000: basic $381.83, OHP $120, tax before reduction $501.83
    // -> reduction $98.17 (2 x $300 − $501.83), total $403.66.
    const mid = ontarioTax({ annualizedTaxableIncome: 22000, baseCpp: 1100, ei: 350, dependantsUnder18: 0 });
    expect(mid.basicTax).toBe(381.83);
    expect(mid.taxReduction).toBe(98.17);
    expect(mid.total).toBe(403.66);
    const high = ontarioTax({ annualizedTaxableIncome: 59435, baseCpp: 2796.75, ei: 978 });
    expect(high.taxReduction).toBe(0);
  });
  it("Ontario brackets: $53,891 -> $2,721.50; $107,785 -> $7,652.80", () => {
    expect(progressiveTaxCA(53891, ONTARIO_BRACKETS_2026)).toBe(2721.5);
    expect(progressiveTaxCA(107785, ONTARIO_BRACKETS_2026)).toBe(7652.8);
  });
});

describe("Ex. 1 — Ontario, $60,000 salary, biweekly (ca.md §9)", () => {
  it("matches the CRA vector exactly: net $47,340.23/yr, $1,820.78/paycheque", () => {
    const r = calculatePaycheck(caInput(60000, "ON"));
    expect(r.country).toBe("CA");
    expect(r.currency).toBe("CAD");
    expect(r.annualWithholding).toBe(5338.29);
    expect(r.annualFederalLiability).toBe(5338.29);
    expect(r.state.code).toBe("ON");
    expect(r.state.status).toBe("implemented");
    expect(r.state.stateTaxAnnual).toBe(2981.73);
    const cpp = r.lines.find((l) => l.label.startsWith("Canada Pension Plan"))!;
    expect(cpp.amountAnnual).toBe(3361.75);
    close(cpp.amountPerPeriod, 129.3);
    const ei = r.lines.find((l) => l.label.startsWith("Employment Insurance"))!;
    expect(ei.amountAnnual).toBe(978);
    expect(r.netAnnual).toBe(47340.23);
    expect(r.netPerPeriod).toBe(1820.78);
    expect(r.marginalRate).toBeCloseTo(0.2965, 4);
    expect(r.cppCapPaycheck).toBeNull();
    expect(r.eiCapPaycheck).toBeNull();
  });
  it("withholding and liability coincide in this clean case; A = $59,435", () => {
    const w = federalTaxWithholding({ annualGross: 60000, claimCode: 1, frequency: "biweekly" });
    expect(w.annualizedTaxableIncome).toBe(59435);
    expect(w.annualTax).toBe(5338.29);
    expect(annualFederalLiabilityCA({ annualGross: 60000, claimCode: 1 }).liability).toBe(5338.29);
  });
});

describe("Ex. 2 — Ontario, $120,000 salary, biweekly — caps + surtax + OHP (ca.md §9)", () => {
  it("matches the CRA vector exactly: net $87,342.29/yr, $3,359.32/paycheque", () => {
    const r = calculatePaycheck(caInput(120000, "ON"));
    expect(r.annualWithholding).toBe(17502.61);
    // Liability ($17,502.14) is $0.47 below withholding here — that is real:
    // the T4127 withholding formula uses CRA's whole-dollar K constants,
    // while the return uses bracket summation. The two are kept separate.
    expect(r.annualFederalLiability).toBe(17502.14);
    expect(r.state.stateTaxAnnual).toBe(9385.58);
    const cpp = r.lines.find((l) => l.label.startsWith("Canada Pension Plan"))!;
    expect(cpp.amountAnnual).toBe(4230.45);
    const cpp2 = r.lines.find((l) => l.label.startsWith("CPP2"))!;
    expect(cpp2.amountAnnual).toBe(416);
    const ei = r.lines.find((l) => l.label.startsWith("Employment Insurance"))!;
    expect(ei.amountAnnual).toBe(1123.07);
    expect(r.netAnnual).toBe(87342.29);
    expect(r.netPerPeriod).toBe(3359.32);
    expect(r.marginalRate).toBeCloseTo(0.4341, 4);
    expect(r.cppCapPaycheck).toBe(16);
    expect(r.cpp2CapPaycheck).toBe(19);
    expect(r.eiCapPaycheck).toBe(15);
  });
  it("Ontario tax detail: basic $7,999.84 + surtax $635.75 + OHP $750.00", () => {
    const w = federalTaxWithholding({ annualGross: 120000, claimCode: 1, frequency: "biweekly" });
    expect(w.annualizedTaxableIncome).toBe(118873);
    const on = ontarioTax({ annualizedTaxableIncome: 118873, baseCpp: 3519.45, ei: 1123.07 });
    expect(on.basicTax).toBe(7999.84);
    expect(on.surtax).toBe(635.75);
    expect(on.healthPremium).toBe(750);
    expect(on.taxReduction).toBe(0);
    expect(on.total).toBe(9385.58);
  });
});

describe("federal-only mode and TD1 claim codes", () => {
  it("federal only, $60,000: net $50,321.96/yr — no provincial tax, with a warning", () => {
    const r = calculatePaycheck(caInput(60000));
    expect(r.state.status).toBe("federal-only");
    expect(r.state.stateTaxAnnual).toBe(0);
    expect(r.netAnnual).toBe(50321.96);
    expect(r.warnings.some((w) => w.includes("provincial tax is not included"))).toBe(true);
  });
  it("TD1 code 0 (no claim) withholds more federal tax than code 1", () => {
    const code1 = calculatePaycheck({ ...caInput(60000, "ON"), td1ClaimCode: 0 });
    const code1Base = calculatePaycheck(caInput(60000, "ON"));
    expect(code1.annualWithholding).toBeGreaterThan(code1Base.annualWithholding);
    close(code1.annualWithholding, 7641.57);
  });
  it("RRSP contributions reduce A and the federal tax", () => {
    const base = calculatePaycheck(caInput(60000, "ON"));
    const rrsp = calculatePaycheck({ ...caInput(60000, "ON"), rrspAnnual: 6000 });
    expect(rrsp.annualWithholding).toBeLessThan(base.annualWithholding);
    expect(rrsp.netAnnual).toBeLessThan(base.netAnnual); // RRSP is a deduction from take-home
    const cppBase = base.lines.find((l) => l.label.startsWith("Canada Pension Plan"))!;
    const cppRrsp = rrsp.lines.find((l) => l.label.startsWith("Canada Pension Plan"))!;
    expect(cppRrsp.amountAnnual).toBe(cppBase.amountAnnual); // CPP still on full gross
  });
});

describe("unsupported / not-implemented jurisdictions", () => {
  it("Quebec throws — QPP/QPIP/Revenu Québec are not implemented, never faked", () => {
    expect(() => calculatePaycheck(caInput(60000, "QC"))).toThrow(/Quebec is not supported yet/);
  });
  it("other provinces return a federal-only result with a warning, never a provincial estimate", () => {
    const bc = calculatePaycheck(caInput(60000, "BC"));
    expect(bc.state.status).toBe("not-implemented");
    expect(bc.state.stateTaxAnnual).toBe(0);
    expect(bc.netAnnual).toBe(50321.96);
    expect(bc.warnings.some((w) => w.includes("British Columbia"))).toBe(true);
  });
  it("wrong tax year throws", () => {
    expect(() => calculatePaycheck({ ...caInput(60000, "ON"), taxYear: 2027 })).toThrow(/2026 only/);
  });
  it("BPA phase-out range carries the approximation warning", () => {
    const r = calculatePaycheck(caInput(220000, "ON"));
    expect(r.bpaPhaseOutApproximate).toBe(true);
    expect(r.warnings.some((w) => w.includes("phase-out"))).toBe(true);
    expect(r.netAnnual).toBeGreaterThan(0);
  });
});

describe("overtime — Ontario 44h vs federal 40h", () => {
  it("Ontario: 1.5x over 44h — $30/hr, 44 regular + 6 OT = $1,590/week", () => {
    const ot = ontarioOvertimePay({ hourlyRate: 30, overtimeHoursPerWeek: 6 });
    expect(ot.regularPay).toBe(1320);
    expect(ot.overtimePay).toBe(270);
    expect(ot.overtimePremium).toBe(90);
    expect(ot.totalWeekly).toBe(1590);
  });
  it("Federal (Canada Labour Code): 1.5x over 40h — $30/hr, 40 regular + 6 OT = $1,470/week", () => {
    const ot = federalOvertimePay({ hourlyRate: 30, overtimeHoursPerWeek: 6 });
    expect(ot.regularPay).toBe(1200);
    expect(ot.totalWeekly).toBe(1470);
  });
  it("overtime pay is ordinary income — no US-style overtime deduction exists in the CA result", () => {
    const r = calculatePaycheck(caInput(60000, "ON"));
    expect(r.otDeductionAnnual).toBe(0);
    expect(r.otTaxSavingAnnual).toBe(0);
  });
});

describe("YTD caps change the current paycheque", () => {
  it("after 15 paycheques ($69,230.70 YTD) the next paycheque has $0 EI and a part-period CPP (cap #16)", () => {
    const fresh = calculatePaycheck(caInput(120000, "ON"));
    const late = calculatePaycheck({ ...caInput(120000, "ON"), ytdWagesBefore: 69230.7 });
    const eiFresh = fresh.lines.find((l) => l.label.startsWith("Employment Insurance"))!;
    const eiLate = late.lines.find((l) => l.label.startsWith("Employment Insurance"))!;
    const cppLate = late.lines.find((l) => l.label.startsWith("Canada Pension Plan"))!;
    expect(eiFresh.amountPerPeriod).toBeGreaterThan(0);
    expect(eiLate.amountPerPeriod).toBe(0);
    // 15 x $266.61 = $3,999.15 of CPP paid; $231.37 remains to the $4,230.45 cap.
    close(cppLate.amountPerPeriod, 231.37, 0.05);
    expect(late.cppCapPaycheck).toBe(16);
    expect(late.eiCapPaycheck).toBeNull(); // EI cap already passed
    close(late.netPerPeriod, 3349.85, 0.05);
    expect(roundToCents(late.netAnnual)).toBe(roundToCents(fresh.netAnnual));
  });
});
