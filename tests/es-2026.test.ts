import { describe, expect, it } from "vitest";
import { calculatePaycheck } from "../src/lib/tax/engine";
import {
  ES_2026_DATASET_VERSION,
  art20ReductionAnnual,
  da61DeductionAnnual,
  irpfAnnual,
  minimoPersonalAnnual,
  overtimePayES,
  ssEmployeeAnnual,
  withholdingAnnual,
  ES_MINIMO_STATE,
  ES_MINIMO_CCAA,
} from "../src/lib/tax/es-2026";

/**
 * Spain 2026 — worked examples from the research file
 * (eu-de-fr-nl-it-es.md §5.9), checked arithmetic, plus the
 * €30,000 cross-check table for the five verified CCAAs
 * (titanesdeldinero.com, BOE consolidated texts consulted
 * 23 Oct 2026): this engine reproduces all five published IRPF
 * figures exactly.
 *
 * Assumptions for ES-1/ES-2/ES-3: single, under 65, no children,
 * indefinite contract, common territory, no other income or
 * deductions, REFERENCE autonomous scale (= state scale) — i.e.
 * illustrative, not Madrid/Catalonia/etc. Annual IRPF =
 * withholding here because the art. 101 scale equals the combined
 * reference scale.
 */

const base = {
  countryCode: "ES" as const,
  taxYear: 2026,
  filingStatus: "single" as const,
  frequency: "monthly" as const,
};

describe("ES-1 — €40,000 gross/yr, 14 pagas, reference scale", () => {
  const r = calculatePaycheck({ ...base, annualGross: 40000 });

  it("matches the worked example exactly", () => {
    expect(r.datasetVersion).toBe(ES_2026_DATASET_VERSION);
    expect(r.netAnnual).toBe(29655);
    expect(r.esIrpfAnnual).toBe(7745);
    expect(r.esSsAnnual).toBe(2600);
    expect(r.esBaseLiquidableAnnual).toBe(35400);
    expect(r.esStateCuotaAnnual).toBe(3872.5);
    expect(r.esAutonomousCuotaAnnual).toBe(3872.5);
    expect(r.esArt20Annual).toBe(0);
    expect(r.esDa61Annual).toBe(0);
    expect(r.marginalRate).toBeCloseTo(0.37, 4);
  });

  it("withholding tipo is truncated, not rounded (19.3625% -> 19.36%)", () => {
    expect(r.esWithholdingRate).toBe(0.1936);
    // Per paga: 19.36% x €2,857.14 = €553.14; annual paid €7,743.96,
    // so €1.04 more is owed on Renta (the truncation drift).
    expect(r.esWithholdingAnnual).toBe(7743.96);
    expect(r.esRefundOrPayableAnnual).toBe(1.04);
  });

  it("ordinary month carries SS, extra pay does not", () => {
    expect(r.grossPerPeriod).toBe(2857.14);
    expect(r.esOrdinaryNetMonthly).toBe(2087.33);
    expect(r.esExtraNetMonthly).toBe(2304);
    expect(r.esPagas).toBe(14);
  });
});

describe("ES-2 — €30,000 gross/yr, 14 pagas, reference scale", () => {
  const r = calculatePaycheck({ ...base, annualGross: 30000 });

  it("matches the worked example exactly", () => {
    expect(r.netAnnual).toBe(23124);
    expect(r.esIrpfAnnual).toBe(4926);
    expect(r.esSsAnnual).toBe(1950);
    expect(r.esBaseLiquidableAnnual).toBe(26050);
    expect(r.esWithholdingRate).toBe(0.1642);
    expect(r.esWithholdingAnnual).toBe(4926.04);
    expect(r.esRefundOrPayableAnnual).toBe(-0.04);
  });

  it("ordinary and extra months match the worked example", () => {
    expect(r.esOrdinaryNetMonthly).toBe(1628.5);
    expect(r.esExtraNetMonthly).toBe(1791);
  });
});

describe("ES-3 — SMI €17,094/yr, 14 pagas (low-income edge)", () => {
  const r = calculatePaycheck({ ...base, annualGross: 17094 });

  it("annual IRPF is €0 and the net is the SMI less Social Security", () => {
    expect(r.esIrpfAnnual).toBe(0);
    expect(r.esSsAnnual).toBe(1111.11);
    expect(r.esArt20Annual).toBe(5322.94);
    expect(r.esBaseLiquidableAnnual).toBe(8659.95);
    expect(r.esDa61Annual).toBe(590.89);
    expect(r.netAnnual).toBe(15982.89);
  });

  it("withholding still appears on the payslip and is refunded on Renta", () => {
    // Cuota €590.89 ÷ €17,094 = 3.4567% -> truncated 3.45%.
    expect(r.esWithholdingRate).toBe(0.0345);
    expect(r.esWithholdingAnnual).toBe(589.68);
    expect(r.esRefundOrPayableAnnual).toBe(-589.68);
    expect(r.grossPerPeriod).toBe(1221);
  });
});

describe("verified CCAA scales — €30,000, the published cross-check table", () => {
  // Single, under 65, no children, indefinite, 12 pagas in the
  // published table; the annual IRPF is the same in 14 pagas.
  // State half is €2,463 in every CCAA; withholding is the common
  // art. 101 scale (€4,926.04 paid), so the refund/payable differs.
  const cases = [
    { ccaa: "andalucia" as const, irpf: 4862.45, net: 23187.55, refund: -63.59 },
    { ccaa: "cataluna" as const, irpf: 4958.75, net: 23091.25, refund: 32.71 },
    { ccaa: "galicia" as const, irpf: 4794.6, net: 23255.4, refund: -131.44 },
    { ccaa: "madrid" as const, irpf: 4598.02, net: 23451.98, refund: -328.02 },
    { ccaa: "valencia" as const, irpf: 4743.06, net: 23306.94, refund: -182.98 },
  ];
  for (const c of cases) {
    it(`${ccaaLabel(c.ccaa)} IRPF is €${c.irpf} (published figure)`, () => {
      const r = calculatePaycheck({ ...base, annualGross: 30000, esCcaa: c.ccaa });
      expect(r.esStateCuotaAnnual).toBe(2463);
      expect(r.esIrpfAnnual).toBe(c.irpf);
      expect(r.netAnnual).toBe(c.net);
      expect(r.esRefundOrPayableAnnual).toBe(c.refund);
      expect(r.esWithholdingAnnual).toBe(4926.04);
    });
  }

  function ccaaLabel(ccaa: string): string {
    return ccaa === "valencia" ? "Comunitat Valenciana" : ccaa[0].toUpperCase() + ccaa.slice(1);
  }
});

describe("mínimo personal y familiar — the scale-on-mínimo mechanics", () => {
  it("is NOT subtracted from the base: the scale on the mínimo is deducted from the cuota", () => {
    // Base €35,400: state scale €4,399.75, less state scale on the
    // €5,550 mínimo (€527.25) = €3,872.50 — not a scale on €29,850.
    const r = irpfAnnual({ gross: 40000, ssTotal: 2600, ccaa: "reference" });
    expect(r.minimoState).toBe(5550);
    expect(r.stateCuota).toBe(3872.5);
  });

  it("age and children raise the mínimo (state table)", () => {
    expect(minimoPersonalAnnual({ table: ES_MINIMO_STATE })).toBe(5550);
    expect(minimoPersonalAnnual({ table: ES_MINIMO_STATE, ageBand: "65-74" })).toBe(6700);
    expect(minimoPersonalAnnual({ table: ES_MINIMO_STATE, ageBand: "75plus" })).toBe(8100);
    expect(minimoPersonalAnnual({ table: ES_MINIMO_STATE, childrenUnder25: 1 })).toBe(7950);
    expect(minimoPersonalAnnual({ table: ES_MINIMO_STATE, childrenUnder25: 2 })).toBe(10650);
    expect(minimoPersonalAnnual({ table: ES_MINIMO_STATE, childrenUnder25: 1, childrenUnder3: 1 })).toBe(10750);
  });

  it("CCAA-raised mínimos differ from the state mínimo", () => {
    expect(minimoPersonalAnnual({ table: ES_MINIMO_CCAA.madrid })).toBe(5956.65);
    expect(minimoPersonalAnnual({ table: ES_MINIMO_CCAA.valencia })).toBe(6105);
    expect(minimoPersonalAnnual({ table: ES_MINIMO_CCAA.andalucia })).toBe(5790);
    expect(minimoPersonalAnnual({ table: ES_MINIMO_CCAA.cataluna })).toBe(5550);
  });

  it("children under 3 cannot exceed children under 25", () => {
    expect(() => minimoPersonalAnnual({ table: ES_MINIMO_STATE, childrenUnder25: 1, childrenUnder3: 2 })).toThrow();
  });

  it("a 70-year-old with one child pays less than a single under-65 at the same salary", () => {
    const young = calculatePaycheck({ ...base, annualGross: 40000 });
    const older = calculatePaycheck({ ...base, annualGross: 40000, esAgeBand: "65-74", esChildrenUnder25: 1 });
    expect(older.esIrpfAnnual ?? 0).toBeLessThan(young.esIrpfAnnual ?? 0);
    expect(older.esMinimoStateAnnual).toBe(5550 + 1150 + 2400);
  });
});

describe("art. 20 reducción and DA 61ª deduction", () => {
  it("art. 20: €7,302 to €14,852, tapering to €0 at €19,747.50", () => {
    expect(art20ReductionAnnual(10000)).toBe(7302);
    expect(art20ReductionAnnual(14852)).toBe(7302);
    expect(art20ReductionAnnual(16830)).toBe(3840.5);
    expect(art20ReductionAnnual(17673.52)).toBe(2364.34);
    expect(art20ReductionAnnual(19747.5)).toBe(0);
    expect(art20ReductionAnnual(30000)).toBe(0);
  });

  it("DA 61ª: €590.89 to €17,094, tapering 0.2× to €0 at €20,048.45", () => {
    expect(da61DeductionAnnual(17094)).toBe(590.89);
    expect(da61DeductionAnnual(18000)).toBe(409.69);
    expect(da61DeductionAnnual(20048.45)).toBe(0);
    expect(da61DeductionAnnual(21000)).toBe(0);
  });

  it("DA 61ª is capped at the cuota íntegra", () => {
    // At €18,000 the DA 61ª is €409.69 and the cuota is larger, so
    // the full deduction applies; at the SMI it is capped by the
    // cuota itself (€590.89 = the whole cuota).
    const smi = irpfAnnual({ gross: 17094, ssTotal: 1111.11, ccaa: "reference" });
    expect(smi.da61).toBe(590.89);
    expect(smi.irpf).toBe(0);
  });
});

describe("Social Security — 6.50% / 6.55%, cap and solidaridad", () => {
  it("6.50% indefinite, 6.55% fixed-term, on the gross ÷ 12 base", () => {
    expect(ssEmployeeAnnual({ gross: 40000 })).toEqual({ total: 2600, regular: 2600, solidaridad: 0, otAdditional: 0, base: 40000 });
    expect(ssEmployeeAnnual({ gross: 40000, contractType: "fixed-term" }).total).toBe(2620);
  });

  it("regular rate caps at €61,214.40/yr; solidaridad applies above it", () => {
    const r = ssEmployeeAnnual({ gross: 80000 });
    // 0.19% × €6,121.44 = €11.630736 + 0.21% × €12,664.16 =
    // €26.594736 → €38.225472 → €38.23 (the total is rounded once,
    // not band by band — 11.63 + 26.59 would give €38.22).
    expect(r.regular).toBe(3978.94);
    expect(r.solidaridad).toBe(38.23);
    expect(r.total).toBe(4017.17);
    const high = ssEmployeeAnnual({ gross: 100000 });
    expect(high.regular).toBe(3978.94);
    expect(high.solidaridad).toBe(82.68);
    expect(high.total).toBe(4061.62);
  });
});

describe("withholding (retención) vs annual liability", () => {
  it("reference mode: withholding cuota equals the liability", () => {
    expect(withholdingAnnual({ gross: 40000, baseLiquidable: 35400 })).toEqual({ cuotaRetencion: 7745, tipo: 0.1936 });
    expect(withholdingAnnual({ gross: 17094, baseLiquidable: 8659.95 })).toEqual({ cuotaRetencion: 590.89, tipo: 0.0345 });
  });

  it("a Madrid resident withholds at the common scale but owes the Madrid liability", () => {
    const r = calculatePaycheck({ ...base, annualGross: 30000, esCcaa: "madrid" });
    expect(r.esWithholdingRate).toBe(0.1642);
    expect(r.esIrpfAnnual).toBe(4598.02);
    expect(r.esRefundOrPayableAnnual).toBe(-328.02);
  });
});

describe("12 vs 14 pagas — same annual figures, different cash calendar", () => {
  it("annual net is identical; monthly net differs", () => {
    const p14 = calculatePaycheck({ ...base, annualGross: 40000, esPagas: 14 });
    const p12 = calculatePaycheck({ ...base, annualGross: 40000, esPagas: 12 });
    expect(p12.netAnnual).toBe(p14.netAnnual);
    expect(p12.esIrpfAnnual).toBe(p14.esIrpfAnnual);
    expect(p12.grossPerPeriod).toBe(3333.33);
    expect(p12.netPerPeriod).toBe(2471.25);
    expect(p12.esExtraNetMonthly).toBeUndefined();
    expect(p14.esExtraNetMonthly).toBe(2304);
  });
});

describe("overtime — convenio multiplier, no statutory premium", () => {
  it("prices overtime at the convenio multiplier with the 4.70% additional SS", () => {
    const ot = overtimePayES({ hourlyRate: 20, overtimeHoursWeekly: 1, multiplier: 1.5 });
    expect(ot.overtimeHoursAnnual).toBe(52);
    expect(ot.overtimePayAnnual).toBe(1560);
    expect(ot.overtimePremiumAnnual).toBe(520);
    expect(ot.additionalSsAnnual).toBe(73.32);
  });

  it("multiplier below 1.0 is refused — an overtime hour pays at least the ordinary rate", () => {
    expect(() => overtimePayES({ hourlyRate: 20, overtimeHoursWeekly: 1, multiplier: 0.5 })).toThrow(/below 1.0/);
  });

  it("overtime pay is additional gross, taxable and SS-bearing", () => {
    const base_only = calculatePaycheck({ ...base, annualGross: 40000 });
    const withOt = calculatePaycheck({ ...base, annualGross: 40000, esOtHoursWeekly: 1, esOtHourlyRate: 20, esOtMultiplier: 1.5 });
    expect(withOt.grossAnnual).toBe(41560);
    expect(withOt.esSsAnnual ?? 0).toBeGreaterThan(base_only.esSsAnnual ?? 0);
  });

  it("more than 80 h/year warns (ET art. 35.2 cap) but still calculates", () => {
    const r = calculatePaycheck({ ...base, annualGross: 40000, esOtHoursWeekly: 2, esOtHourlyRate: 20, esOtMultiplier: 1.5 });
    expect(r.warnings.some((w) => w.includes("80 hours"))).toBe(true);
  });
});

describe("adapter guards", () => {
  it("wrong tax year throws", () => {
    expect(() => calculatePaycheck({ ...base, annualGross: 40000, taxYear: 2027 })).toThrow(/2026 only/);
  });

  it("negative gross throws", () => {
    expect(() => calculatePaycheck({ ...base, annualGross: -1 })).toThrow(/non-negative/);
  });

  it("overtime without an hourly rate throws", () => {
    expect(() => calculatePaycheck({ ...base, annualGross: 40000, esOtHoursWeekly: 2 })).toThrow(/hourly rate/);
  });

  it("children under 3 above children under 25 throws", () => {
    expect(() => calculatePaycheck({ ...base, annualGross: 40000, esChildrenUnder25: 1, esChildrenUnder3: 2 })).toThrow();
  });
});
