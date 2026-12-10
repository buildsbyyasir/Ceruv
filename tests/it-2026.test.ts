import { describe, expect, it } from "vitest";
import { calculatePaycheck } from "../src/lib/tax/engine";
import {
  childrenDetrazioneAnnual, cuneoFiscaleAnnual, detrazioneLavoroDipendente,
  inpsAnnual, irpefLordaAnnual, lazioRegionalAnnual, municipalSurchargeAnnual,
  overtimePayIT, regionalSurchargeAnnual, tfrAccruedAnnual,
  trattamentoIntegrativoAnnual,
} from "../src/lib/tax/it-2026";

const base = (overrides: Record<string, unknown> = {}) => ({
  countryCode: "IT" as const,
  taxYear: 2026,
  filingStatus: "single" as const,
  annualGross: 40000,
  frequency: "monthly" as const,
  ...overrides,
});

describe("IRPEF lorda (art. 11 TUIR, L. 199/2025 — 23% / 33% / 43%)", () => {
  it("charges 23% to €28,000, 33% to €50,000, 43% above", () => {
    expect(irpefLordaAnnual(28000).total).toBe(6440);
    expect(irpefLordaAnnual(50000).total).toBe(13700);
    expect(irpefLordaAnnual(60000).total).toBe(18000);
    expect(irpefLordaAnnual(0).total).toBe(0);
  });
  it("uses the 33% second band, not the old 35%", () => {
    // At €50,000 the 2025 rules would give €14,140; 2026 gives €13,700.
    expect(irpefLordaAnnual(50000).band2).toBe(7260);
  });
});

describe("Detrazione per lavoro dipendente (art. 13 TUIR)", () => {
  it("is €1,955 to €15,000 and €0 above €50,000", () => {
    expect(detrazioneLavoroDipendente(15000)).toBe(1955);
    expect(detrazioneLavoroDipendente(50000)).toBe(0);
    expect(detrazioneLavoroDipendente(60000)).toBe(0);
  });
  it("adds €65 for reddito €25,000–€35,000", () => {
    // At €28,000: 1,910 + 1,190 × 0 + 65 = €1,975.
    expect(detrazioneLavoroDipendente(28000)).toBe(1975);
    // At €35,000: 1,910 × 15,000/22,000 = €1,302.27 + €65 = €1,367.27.
    expect(detrazioneLavoroDipendente(35000)).toBe(1367.27);
  });
  it("does NOT floor the tapering bands — the €690/€1,380 minimum attaches only to the ≤ €15,000 band (art. 13 c. 1(a))", () => {
    // At €45,000 the formula gives 1,910 × 5,000/22,000 = €434.09 — no floor.
    // Verified against the TUIR art. 13 text (def.finanze.it): at €50,000
    // the detrazione is €0.00, and it is €0 above €50,000.
    expect(detrazioneLavoroDipendente(45000)).toBe(434.09);
    expect(detrazioneLavoroDipendente(49999)).toBeCloseTo(0.09, 2);
  });
});

describe("Cuneo fiscale (L. 207/2024, structural since L. 199/2025)", () => {
  it("pays the somma esente on the employment income (RAL), not the imponibile", () => {
    // RAL €15,000 → 5.3% band (€8,501–€15,000): €795.
    expect(cuneoFiscaleAnnual({ reddito: 13621.5, employmentIncome: 15000 }).sommaEsente).toBe(795);
    // RAL €8,000 → 7.1% band: €568.
    expect(cuneoFiscaleAnnual({ reddito: 7264.8, employmentIncome: 8000 }).sommaEsente).toBe(568);
    // RAL €18,000 → 4.8% band: €864.
    expect(cuneoFiscaleAnnual({ reddito: 16345.8, employmentIncome: 18000 }).sommaEsente).toBe(864);
  });
  it("pays the €1,000 ulteriore detrazione at €20,001–€32,000, phased out to €40,000", () => {
    expect(cuneoFiscaleAnnual({ reddito: 25000, employmentIncome: 25000 }).ulterioreDetrazione).toBe(1000);
    expect(cuneoFiscaleAnnual({ reddito: 36000, employmentIncome: 36000 }).ulterioreDetrazione).toBe(500);
    expect(cuneoFiscaleAnnual({ reddito: 45000, employmentIncome: 45000 }).ulterioreDetrazione).toBe(0);
    expect(cuneoFiscaleAnnual({ reddito: 45000, employmentIncome: 45000 }).sommaEsente).toBe(0);
  });
});

describe("Trattamento integrativo (DL 3/2020 — NOT a flat €100/month)", () => {
  it("pays €1,200 at low reddito when the gross tax exceeds the detrazione minus €75", () => {
    expect(trattamentoIntegrativoAnnual({ reddito: 12000, impostaLorda: 2760, detrazioneLavoro: 1955 })).toBe(1200);
    // Gross tax €1,775.34 does not exceed €1,955 − €75 = €1,880 → €0.
    expect(trattamentoIntegrativoAnnual({ reddito: 8500, impostaLorda: 1775.34, detrazioneLavoro: 1955 })).toBe(0);
  });
  it("is €0 in the €15,001–€28,000 band unless the detrazioni exceed the gross tax", () => {
    // Research Ex. B: listed detrazioni €3,044.29 < gross tax €6,265.89 → €0.
    expect(trattamentoIntegrativoAnnual({ reddito: 27243, impostaLorda: 6265.89, detrazioneLavoro: 2044.29, altreDetrazioni: 1000 })).toBe(0);
    // With three children 21–29 the detrazioni exceed the gross tax → capped at €1,200.
    expect(trattamentoIntegrativoAnnual({ reddito: 16000, impostaLorda: 3680, detrazioneLavoro: 3008.46, altreDetrazioni: 2485.2 })).toBe(1200);
  });
  it("is €0 above €28,000", () => {
    expect(trattamentoIntegrativoAnnual({ reddito: 36324, impostaLorda: 9186.92, detrazioneLavoro: 1187.33 })).toBe(0);
  });
});

describe("INPS employee (Circ. 6, 30 Jan 2026)", () => {
  it("charges 9.19% plus 1% IVS above €56,224", () => {
    // €60,000: €5,514 + €37.76.
    expect(inpsAnnual({ ral: 60000 }).total).toBe(5551.76);
    expect(inpsAnnual({ ral: 40000 }).total).toBe(3676);
  });
  it("caps the pensionable base at the €122,295 massimale for post-1995 insured", () => {
    // €122,295 × 9.19% = €11,238.91 + (€122,295 − €56,224) × 1% = €660.71.
    expect(inpsAnnual({ ral: 130000 }).total).toBe(11899.62);
    // Pre-1996 insured: no massimale — €11,947 + €737.76.
    expect(inpsAnnual({ ral: 130000, post1995: false }).total).toBe(12684.76);
  });
  it("applies the CIGS (9.49%) and apprentice (5.84%) variants", () => {
    expect(inpsAnnual({ ral: 40000, variant: "cigs" }).total).toBe(3796);
    expect(inpsAnnual({ ral: 40000, variant: "apprentice" }).total).toBe(2336);
  });
});

describe("Regional surcharge (addizionale regionale, MEF 2026 tables)", () => {
  it("bands Lombardia by the IRPEF bands", () => {
    // Research Ex. A: €184.50 + €205.40 + €143.17 = €533.07.
    expect(regionalSurchargeAnnual({ region: "lombardia", imponibile: 36324, irpefNetta: 7540.09 })).toBe(533.07);
    expect(regionalSurchargeAnnual({ region: "lombardia", imponibile: 27243, irpefNetta: 3221.6 })).toBe(377.94);
  });
  it("charges the flat 1.23% regions on the whole imponibile", () => {
    expect(regionalSurchargeAnnual({ region: "veneto", imponibile: 36324, irpefNetta: 7540.09 })).toBe(446.79);
  });
  it("bands Emilia-Romagna 1.33 / 1.93 / 2.78 / 3.33%", () => {
    expect(regionalSurchargeAnnual({ region: "emilia-romagna", imponibile: 36324, irpefNetta: 7540.09 })).toBe(681.81);
  });
  it("is €0 when the IRPEF netta of the year is zero", () => {
    expect(regionalSurchargeAnnual({ region: "lombardia", imponibile: 7718.85, irpefNetta: 0 })).toBe(0);
  });
});

describe("Lazio regional surcharge — the €28,000 cliff (MEF 22-GEN-26, L.R. 20/2025)", () => {
  it("charges 1.73% on the whole income up to €28,000", () => {
    expect(lazioRegionalAnnual({ imponibile: 28000 })).toBe(484.4);
  });
  it("jumps to the ordinary scale above €28,000, softened by the €60 detrazione to €30,000", () => {
    // At €28,001: €259.50 + €432.93 = €692.43 − €60 = €632.43.
    expect(lazioRegionalAnnual({ imponibile: 28001 })).toBe(632.43);
    // At €35,000: €259.50 + €666 = €925.50 (no detrazione above €30,000).
    expect(lazioRegionalAnnual({ imponibile: 35000 })).toBe(925.5);
  });
});

describe("Municipal surcharge (addizionale comunale)", () => {
  it("exempts Milano up to €23,000 imponibile, then charges 0.8% on the WHOLE imponibile (cliff)", () => {
    expect(municipalSurchargeAnnual({ municipality: "milano", imponibile: 23000, irpefNetta: 1000 })).toBe(0);
    expect(municipalSurchargeAnnual({ municipality: "milano", imponibile: 23001, irpefNetta: 1000 })).toBe(184.01);
    expect(municipalSurchargeAnnual({ municipality: "milano", imponibile: 36324, irpefNetta: 7540.09 })).toBe(290.59);
  });
  it("is €0 when the IRPEF netta of the year is zero", () => {
    expect(municipalSurchargeAnnual({ municipality: "milano", imponibile: 7718.85, irpefNetta: 0 })).toBe(0);
  });
});

describe("Children 21–29 detrazione (art. 12 TUIR)", () => {
  it("scales €950 per child by (threshold − reddito)/threshold", () => {
    expect(childrenDetrazioneAnnual({ reddito: 27243, children21to29: 1 })).toBe(677.57);
    expect(childrenDetrazioneAnnual({ reddito: 100000, children21to29: 1 })).toBe(0);
    expect(childrenDetrazioneAnnual({ reddito: 36324, children21to29: 0 })).toBe(0);
  });
});

describe("TFR and overtime", () => {
  it("accrues TFR at ≈ 6.91% of gross", () => {
    expect(tfrAccruedAnnual(40000)).toBe(2764);
  });
  it("takes the overtime multiplier as a user input — no statutory premium", () => {
    const ot = overtimePayIT({ hourlyRate: 20, overtimeHoursWeekly: 5, multiplier: 1.5 });
    expect(ot.overtimePayAnnual).toBe(7800);
    expect(ot.overtimePremiumAnnual).toBe(2600);
    const plain = overtimePayIT({ hourlyRate: 20, overtimeHoursWeekly: 5 });
    expect(plain.overtimePayAnnual).toBe(5200);
    expect(plain.overtimePremiumAnnual).toBe(0);
  });
});

describe("Italy worked examples (research §4.3, Lombardia / Milano, single, no dependants)", () => {
  it("IT-1: RAL €40,000 → netto €27,960.25/yr (€2,150.79/mo over 13 mensilità)", () => {
    const r = calculatePaycheck(base());
    expect(r.country).toBe("IT");
    expect(r.netAnnual).toBe(27960.25);
    expect(r.netPerPeriod).toBe(2150.79);
    expect(r.itInpsAnnual).toBe(3676);
    expect(r.itImponibileAnnual).toBe(36324);
    expect(r.itIrpefLordaAnnual).toBe(9186.92);
    expect(r.itDetrazioneLavoroAnnual).toBe(1187.33);
    expect(r.itCuneoDetrazioneAnnual).toBe(459.5);
    expect(r.itIrpefNettaAnnual).toBe(7540.09);
    expect(r.itRegionalAnnual).toBe(533.07);
    expect(r.itComunaleAnnual).toBe(290.59);
    expect(r.itTrattamentoIntegrativoAnnual).toBe(0);
    expect(r.itTfrAccruedAnnual).toBe(2764);
    expect(r.itMensilita).toBe(13);
  });
  it("IT-2: RAL €30,000 → netto €23,425.52/yr (€1,801.96/mo over 13 mensilità)", () => {
    // NOTE: the research file prints €23,425.54, but its own detrazione
    // intermediate is off by €0.02 (1,910 + 1,190 × 757/13,000 + 65 =
    // €2,044.29, not €2,044.31). This engine follows the formula, so
    // IRPEF netta is €3,221.60 (not €3,221.58) and the netto is
    // €23,425.52. The independent cross-check (cvbooster.ai) gives
    // €23,425.49 — all three agree within €0.05.
    const r = calculatePaycheck(base({ annualGross: 30000 }));
    expect(r.netAnnual).toBe(23425.52);
    expect(r.netPerPeriod).toBe(1801.96);
    expect(r.itInpsAnnual).toBe(2757);
    expect(r.itImponibileAnnual).toBe(27243);
    expect(r.itIrpefLordaAnnual).toBe(6265.89);
    expect(r.itDetrazioneLavoroAnnual).toBe(2044.29);
    expect(r.itCuneoDetrazioneAnnual).toBe(1000);
    expect(r.itIrpefNettaAnnual).toBe(3221.6);
    expect(r.itRegionalAnnual).toBe(377.94);
    expect(r.itComunaleAnnual).toBe(217.94);
    expect(r.itTrattamentoIntegrativoAnnual).toBe(0);
  });
  it("IT-3: RAL €15,000 — somma esente €795 + trattamento integrativo €1,200, no comunale (exempt)", () => {
    const r = calculatePaycheck(base({ annualGross: 15000 }));
    expect(r.itSommaEsenteAnnual).toBe(795);
    expect(r.itTrattamentoIntegrativoAnnual).toBe(1200);
    expect(r.itComunaleAnnual).toBe(0);
    expect(r.itRegionalAnnual).toBe(167.54);
    expect(r.netAnnual).toBe(14271.01);
  });
  it("IT-4: RAL €8,500 — IRPEF netta €0, so no surcharges at all", () => {
    const r = calculatePaycheck(base({ annualGross: 8500 }));
    expect(r.itIrpefNettaAnnual).toBe(0);
    expect(r.itRegionalAnnual).toBe(0);
    expect(r.itComunaleAnnual).toBe(0);
    expect(r.itSommaEsenteAnnual).toBe(603.5);
    expect(r.netAnnual).toBe(8322.35);
  });
  it("mensilità changes the monthly net, never the annual net", () => {
    const m12 = calculatePaycheck(base({ itMensilita: 12 }));
    const m14 = calculatePaycheck(base({ itMensilita: 14 }));
    expect(m12.netAnnual).toBe(27960.25);
    expect(m12.netPerPeriod).toBe(2330.02);
    expect(m14.netAnnual).toBe(27960.25);
    expect(m14.netPerPeriod).toBe(1997.16);
  });
  it("Lazio at RAL €40,000 uses the ordinary scale (imponibile €36,324 > €28,000)", () => {
    // €259.50 + €21,324 × 3.33% = €969.59 (no €60 detrazione above €30,000).
    const r = calculatePaycheck(base({ itRegion: "lazio" }));
    expect(r.itRegionalAnnual).toBe(969.59);
    expect(r.netAnnual).toBe(27523.73);
  });
  it("overtime pay is added to the RAL and taxed as ordinary income", () => {
    const r = calculatePaycheck(base({ itOtHoursWeekly: 5, itOtHourlyRate: 20, itOtMultiplier: 1.5 }));
    expect(r.grossAnnual).toBe(47800);
    expect(r.netAnnual).toBeGreaterThan(27960.25);
  });
});

describe("Italy guards", () => {
  it("wrong tax year throws", () => {
    expect(() => calculatePaycheck(base({ taxYear: 2027 }))).toThrow(/2027/);
  });
  it("a custom region without a verified rate throws instead of guessing", () => {
    expect(() => calculatePaycheck(base({ itRegion: "custom" }))).toThrow(/regional surcharge rate/);
    expect(() => calculatePaycheck(base({ itRegion: "custom", itCustomRegionalRatePercent: 1.23 }))).not.toThrow();
  });
  it("a custom comune without a verified rate throws instead of guessing", () => {
    expect(() => calculatePaycheck(base({ itMunicipality: "custom" }))).toThrow(/municipal surcharge rate/);
  });
  it("biweekly pay throws — Italy pays monthly", () => {
    expect(() => calculatePaycheck(base({ frequency: "biweekly" }))).toThrow(/not an Italy pay frequency/);
  });
});
