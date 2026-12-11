/**
 * Tier B state paycheck tests (2026): Oregon, Minnesota, Pennsylvania,
 * New Jersey.
 *
 * Vectors are the worked examples in ~/workspace/ceruv/usa-50/packages/:
 *  #15 Oregon (worked-examples.md), #23 Minnesota (worked-examples.md),
 *  #10 Pennsylvania (worked-examples.md), #09 New Jersey
 *  (worked-examples.md).
 *
 * Rounding: per-paycheck figures are annual ÷ periods rounded to the
 * cent, and net per paycheck is computed from the rounded per-paycheck
 * lines — so a per-period net can drift $0.01 from annual ÷ periods.
 * Where the package's own table shows the annual-derived net, the test
 * asserts the sum-of-rounded-lines net and notes the $0.01 drift.
 *
 * MINNESOTA EXAMPLE 3 CORRECTION (applied here, per the verification
 * pass): the package's $14,467.94 total came from summing UNROUNDED
 * bracket slices. The corrected convention rounds each slice to the cent
 * before summing: $1,782.09 + $5,176.16 + $7,357.02 + $152.68 =
 * $14,467.95, take-home $149,019.05/yr, $12,418.25/mo annual-derived.
 * These tests assert the CORRECTED $14,467.95 / $149,019.05 figures.
 */
import { describe, expect, it } from "vitest";
import {
  US_STATES_D_DATASET_VERSION,
  US_STATES_D_TAX_YEAR,
  US_STATES_D_VERIFIED_AT,
  minnesotaPaycheck,
  newJerseyPaycheck,
  oregonPaycheck,
  pennsylvaniaPaycheck,
} from "../src/lib/tax/us-states-d";

// ------------------------------------------------------------------ OREGON ---

describe("oregonPaycheck", () => {
  it("Ex. 1: $65,000 single, biweekly — $4,622.13 OR tax, net $49,330.37", () => {
    const r = oregonPaycheck({ grossAnnual: 65000, frequency: "biweekly", status: "single" });
    expect(r.stateTaxAnnual).toBe(4622.13);
    expect(r.stateTaxPerPeriod).toBe(177.77);
    expect(r.stateTaxKind).toBe("liability");
    expect(r.oregonTaxableIncome).toBe(56470);
    expect(r.transitTaxAnnual).toBe(65);
    expect(r.paidLeaveAnnual).toBe(390);
    expect(r.federalWithholdingAnnual).toBe(5620);
    expect(r.socialSecurityAnnual).toBe(4030);
    expect(r.medicareAnnual).toBe(942.5);
    expect(r.netAnnual).toBe(49330.37);
    // Sum of rounded per-paycheck lines; the package's annual-derived net
    // is $1,897.32 (1c drift, documented in worked-examples.md).
    expect(r.netPerPeriod).toBe(1897.33);
  });

  it("Ex. 2: $48,000 MFJ, biweekly — $2,914.50 OR tax, net $39,497.50", () => {
    const r = oregonPaycheck({ grossAnnual: 48000, frequency: "biweekly", status: "married-joint" });
    expect(r.stateTaxAnnual).toBe(2914.5);
    expect(r.stateTaxPerPeriod).toBe(112.1);
    expect(r.oregonTaxableIncome).toBe(40600);
    expect(r.federalWithholdingAnnual).toBe(1580);
    expect(r.netAnnual).toBe(39497.5);
    // Package annual-derived net is $1,519.13 (1c drift).
    expect(r.netPerPeriod).toBe(1519.12);
  });

  it("Ex. 3: $220,000 single, biweekly — SS + Paid Leave capped, $0 federal subtraction, net $142,424.59", () => {
    const r = oregonPaycheck({ grossAnnual: 220000, frequency: "biweekly", status: "single" });
    expect(r.stateTaxAnnual).toBe(19735.41);
    expect(r.stateTaxPerPeriod).toBe(759.05);
    expect(r.federalSubtraction).toBe(0);
    expect(r.oregonTaxableIncome).toBe(217090);
    expect(r.socialSecurityAnnual).toBe(11439);
    expect(r.additionalMedicareAnnual).toBe(180);
    expect(r.paidLeaveAnnual).toBe(1107);
    expect(r.transitTaxAnnual).toBe(220);
    expect(r.netAnnual).toBe(142424.59);
    // Matches the package's $5,477.87 exactly here: the combined
    // Medicare + Additional Medicare per-period line is $129.62
    // ((3,190 + 180) ÷ 26), not $122.69 + $6.92 = $129.61.
    expect(r.netPerPeriod).toBe(5477.87);
    expect(r.ssCapPaycheck).toBe(22);
  });

  it("Ex. 3a: $220,000 single, both Portland toggles — SHS $890.90, PFA $1,381.35, net $140,152.34", () => {
    const r = oregonPaycheck({
      grossAnnual: 220000,
      frequency: "biweekly",
      status: "single",
      metroPortland: true,
      multnomahPortland: true,
    });
    expect(r.metroShsAnnual).toBe(890.9);
    expect(r.multnomahPfaAnnual).toBe(1381.35);
    expect(r.stateTaxAnnual).toBe(19735.41);
    expect(r.netAnnual).toBe(140152.34);
  });

  it("warns about the DOR Tax Table below $50,000 of Oregon taxable income, and excludes the Arts Tax", () => {
    const r = oregonPaycheck({ grossAnnual: 65000, frequency: "biweekly", status: "single" });
    expect(r.oregonTaxableIncome).toBeGreaterThan(50000);
    const low = oregonPaycheck({ grossAnnual: 30000, frequency: "biweekly", status: "single" });
    expect(low.warnings.join(" ")).toContain("DOR Tax Table");
    expect(r.warnings.join(" ")).toContain("Arts Tax");
  });

  it("MFS: Single-chart estimate with an unverified-cap warning", () => {
    const r = oregonPaycheck({ grossAnnual: 65000, frequency: "biweekly", status: "married-separate" });
    expect(r.warnings.join(" ")).toContain("unverified");
    expect(r.stateTaxAnnual).toBeGreaterThan(0);
  });
});

// --------------------------------------------------------------- MINNESOTA ---

describe("minnesotaPaycheck", () => {
  it("Ex. 1: $65,000 single, biweekly — $2,896.61 MN tax, net $51,510.89", () => {
    const r = minnesotaPaycheck({ grossAnnual: 65000, frequency: "biweekly", status: "single" });
    expect(r.stateTaxAnnual).toBe(2896.61);
    expect(r.stateTaxPerPeriod).toBe(111.41);
    expect(r.stateTaxKind).toBe("liability");
    expect(r.minnesotaTaxableIncome).toBe(49700);
    expect(r.federalWithholdingAnnual).toBe(5620);
    expect(r.netAnnual).toBe(51510.89);
    expect(r.netPerPeriod).toBe(1981.19);
  });

  it("Ex. 2: $120,000 MFJ, biweekly — $5,373.05 MN tax, net $95,406.95", () => {
    const r = minnesotaPaycheck({ grossAnnual: 120000, frequency: "biweekly", status: "married-joint" });
    expect(r.stateTaxAnnual).toBe(5373.05);
    expect(r.stateTaxPerPeriod).toBe(206.66);
    expect(r.minnesotaTaxableIncome).toBe(89400);
    expect(r.federalWithholdingAnnual).toBe(10040);
    expect(r.netAnnual).toBe(95406.95);
    expect(r.netPerPeriod).toBe(3669.5);
  });

  it("Ex. 3 CORRECTED: $220,000 single, monthly — $14,467.95 MN tax, net $149,019.05", () => {
    const r = minnesotaPaycheck({ grossAnnual: 220000, frequency: "monthly", status: "single" });
    // Corrected per-slice rounding: 1782.09 + 5176.16 + 7357.02 + 152.68.
    // The package's uncorrected $14,467.94 / $149,019.06 must NOT be used.
    expect(r.stateTaxAnnual).toBe(14467.95);
    expect(r.stateTaxPerPeriod).toBe(1205.66);
    expect(r.minnesotaTaxableIncome).toBe(204700);
    expect(r.socialSecurityAnnual).toBe(11439);
    expect(r.additionalMedicareAnnual).toBe(180);
    expect(r.netAnnual).toBe(149019.05);
    // Sum of rounded per-paycheck lines; corrected annual-derived monthly
    // net is $12,418.25 (1c drift).
    expect(r.netPerPeriod).toBe(12418.26);
  });

  it("Ex. 4: $69,160 (hourly $28, 45 hrs/wk), biweekly — $3,179.49 MN tax, net $54,304.57", () => {
    const r = minnesotaPaycheck({ grossAnnual: 69160, frequency: "biweekly", status: "single" });
    expect(r.stateTaxAnnual).toBe(3179.49);
    expect(r.stateTaxPerPeriod).toBe(122.29);
    expect(r.federalWithholdingAnnual).toBe(6385.2);
    expect(r.netAnnual).toBe(54304.57);
    expect(r.netPerPeriod).toBe(2088.64);
  });

  it("Paid Leave toggle (default OFF): 0.44% to $185,000 when on", () => {
    const off = minnesotaPaycheck({ grossAnnual: 65000, frequency: "biweekly", status: "single" });
    expect(off.paidLeaveAnnual).toBe(0);
    expect(off.netAnnual).toBe(51510.89);
    const on = minnesotaPaycheck({ grossAnnual: 65000, frequency: "biweekly", status: "single", paidLeave: true });
    expect(on.paidLeaveAnnual).toBe(286);
    expect(on.netAnnual).toBe(51224.89);
    expect(on.netPerPeriod).toBe(1970.19);
  });

  it("warns above the standard-deduction phaseout and about Tax Tables below $100,000", () => {
    const high = minnesotaPaycheck({ grossAnnual: 300000, frequency: "monthly", status: "single" });
    expect(high.warnings.join(" ")).toContain("$244,400");
    const low = minnesotaPaycheck({ grossAnnual: 65000, frequency: "biweekly", status: "single" });
    expect(low.warnings.join(" ")).toContain("Tax Tables");
    expect(low.warnings.join(" ")).toContain("no local income tax");
  });

  it("dependent exemption: $5,300 per dependent reduces MN taxable income", () => {
    const r = minnesotaPaycheck({ grossAnnual: 65000, frequency: "biweekly", status: "single", dependents: 1 });
    expect(r.minnesotaTaxableIncome).toBe(44400);
    expect(r.stateTaxAnnual).toBe(2536.21);
  });
});

// ------------------------------------------------------------ PENNSYLVANIA ---

describe("pennsylvaniaPaycheck", () => {
  it("Ex. 1: $65,000 single, biweekly, no local — PA $1,995.50, net $52,412.00", () => {
    const r = pennsylvaniaPaycheck({ grossAnnual: 65000, frequency: "biweekly", status: "single" });
    expect(r.stateTaxAnnual).toBe(1995.5);
    expect(r.stateTaxPerPeriod).toBe(76.75);
    expect(r.stateTaxKind).toBe("withholding");
    expect(r.localTaxAnnual).toBe(0);
    expect(r.federalWithholdingAnnual).toBe(5620);
    expect(r.netAnnual).toBe(52412);
    expect(r.netPerPeriod).toBe(2015.85);
  });

  it("Ex. 2: $250,000 single, biweekly — SS capped $11,439, Addl Medicare $450, net $175,507.00", () => {
    const r = pennsylvaniaPaycheck({ grossAnnual: 250000, frequency: "biweekly", status: "single" });
    expect(r.stateTaxAnnual).toBe(7675);
    expect(r.stateTaxPerPeriod).toBe(295.19);
    expect(r.federalWithholdingAnnual).toBe(51304);
    expect(r.socialSecurityAnnual).toBe(11439);
    expect(r.additionalMedicareAnnual).toBe(450);
    expect(r.ssCapPaycheck).toBe(20);
    expect(r.netAnnual).toBe(175507);
    // Annualised per-period view (money rule: annual ÷ periods). The
    // package's early-year paycheck (periods 1–19) nets $6,611.39, when
    // SS is still $596.15/check and Additional Medicare has not started.
    expect(r.netPerPeriod).toBe(6750.27);
  });

  it("Ex. 3: $65,000 single, Philadelphia resident — local $2,429.38, net $49,982.62", () => {
    const r = pennsylvaniaPaycheck({
      grossAnnual: 65000,
      frequency: "biweekly",
      status: "single",
      locality: "philadelphia-resident",
    });
    expect(r.stateTaxAnnual).toBe(1995.5);
    expect(r.localTaxAnnual).toBe(2429.38);
    expect(r.localTaxPerPeriod).toBe(93.44);
    expect(r.netAnnual).toBe(49982.62);
    expect(r.netPerPeriod).toBe(1922.41);
  });

  it("Ex. 3b: $65,000 single, Philadelphia nonresident — local $2,227.88, net $50,184.12", () => {
    const r = pennsylvaniaPaycheck({
      grossAnnual: 65000,
      frequency: "biweekly",
      status: "single",
      locality: "philadelphia-nonresident",
    });
    expect(r.localTaxAnnual).toBe(2227.88);
    expect(r.netAnnual).toBe(50184.12);
    expect(r.netPerPeriod).toBe(1930.16);
  });

  it("Ex. 4: $52,000 single, weekly vs biweekly — same annual net $42,365.60", () => {
    const weekly = pennsylvaniaPaycheck({ grossAnnual: 52000, frequency: "weekly", status: "single" });
    const biweekly = pennsylvaniaPaycheck({ grossAnnual: 52000, frequency: "biweekly", status: "single" });
    expect(weekly.stateTaxAnnual).toBe(1596.4);
    expect(weekly.federalWithholdingAnnual).toBe(4060);
    expect(weekly.netAnnual).toBe(42365.6);
    expect(weekly.netPerPeriod).toBe(814.72);
    expect(biweekly.netAnnual).toBe(42365.6);
    expect(biweekly.netPerPeriod).toBe(1629.45);
  });

  it("Pittsburgh preset: resident 3.0% total, labelled Pittsburgh (Pittsburgh SD)", () => {
    const r = pennsylvaniaPaycheck({
      grossAnnual: 65000,
      frequency: "biweekly",
      status: "single",
      locality: "pittsburgh",
    });
    expect(r.localityLabel).toBe("Pittsburgh (Pittsburgh SD)");
    expect(r.localTaxAnnual).toBe(1950);
    expect(r.netAnnual).toBe(50462);
    expect(r.warnings.join(" ")).toContain("Baldwin-Whitehall");
  });

  it("401(k) stays taxable in PA: pre-tax does not reduce the PA line", () => {
    const r = pennsylvaniaPaycheck({
      grossAnnual: 65000,
      frequency: "biweekly",
      status: "single",
      preTax401kAnnual: 6500,
    });
    expect(r.stateTaxAnnual).toBe(1995.5);
    expect(r.warnings.join(" ")).toContain("0.07%");
  });
});

// -------------------------------------------------------------- NEW JERSEY ---

describe("newJerseyPaycheck", () => {
  it("Vector 1: $78,000 single, biweekly — NJ $2,778.65/yr, $106.87/check, net $60,406.35", () => {
    const r = newJerseyPaycheck({ grossAnnual: 78000, frequency: "biweekly", status: "single" });
    expect(r.stateTaxAnnual).toBe(2778.65);
    expect(r.stateTaxPerPeriod).toBe(106.87);
    expect(r.stateTaxKind).toBe("liability");
    expect(r.njTaxableIncome).toBe(77000);
    expect(r.njUiWfAnnual).toBe(190.4);
    expect(r.njTdiAnnual).toBe(148.2);
    expect(r.njFliAnnual).toBe(179.4);
    expect(r.federalWithholdingAnnual).toBe(8330);
    expect(r.netAnnual).toBe(60406.35);
    expect(r.netPerPeriod).toBe(2323.33);
  });

  it("Vector 2: $250,000 single, biweekly — NJ $13,735.05, TDI/FLI capped, net $168,537.93", () => {
    const r = newJerseyPaycheck({ grossAnnual: 250000, frequency: "biweekly", status: "single" });
    expect(r.stateTaxAnnual).toBe(13735.05);
    expect(r.stateTaxPerPeriod).toBe(528.27);
    expect(r.socialSecurityAnnual).toBe(11439);
    expect(r.additionalMedicareAnnual).toBe(450);
    expect(r.njTdiAnnual).toBe(325.09);
    expect(r.njFliAnnual).toBe(393.53);
    expect(r.njUiWfAnnual).toBe(190.4);
    expect(r.netAnnual).toBe(168537.93);
    expect(r.netPerPeriod).toBe(6482.23);
  });

  it("Vector 3: $69,160 (hourly $28, 45 hrs/wk), weekly — NJ $2,273.34, net $54,729.85 / $1,052.49", () => {
    const weekly = newJerseyPaycheck({ grossAnnual: 69160, frequency: "weekly", status: "single" });
    expect(weekly.stateTaxAnnual).toBe(2273.34);
    expect(weekly.stateTaxPerPeriod).toBe(43.72);
    expect(weekly.federalWithholdingAnnual).toBe(6385.2);
    expect(weekly.netAnnual).toBe(54729.85);
    expect(weekly.netPerPeriod).toBe(1052.49);
    const biweekly = newJerseyPaycheck({ grossAnnual: 69160, frequency: "biweekly", status: "single" });
    expect(biweekly.netAnnual).toBe(54729.85);
    expect(biweekly.netPerPeriod).toBe(2105);
  });

  it("MFJ uses Table B ($2,000 exemption)", () => {
    const r = newJerseyPaycheck({ grossAnnual: 120000, frequency: "biweekly", status: "married-joint" });
    expect(r.njTaxableIncome).toBe(118000);
    // 118,000 × 5.525% − 2,775 = 6,519.50 − 2,775
    expect(r.stateTaxAnnual).toBe(3744.5);
  });

  it("carries the quantified NJ-WT estimator gap and the NJ–PA reciprocity note", () => {
    const r = newJerseyPaycheck({ grossAnnual: 78000, frequency: "biweekly", status: "single" });
    const text = r.warnings.join(" ") + r.lines.map((l) => l.note ?? "").join(" ");
    expect(text).toContain("$118.39");
    expect(text).toContain("$106.87");
    expect(text).toContain("NJ–PA reciprocity");
    expect(text).not.toContain("40:48C-16");
  });

  it("401(k) up to the federal limit reduces the NJ base (N.J.S.A. 54A:6-21)", () => {
    const r = newJerseyPaycheck({
      grossAnnual: 78000,
      frequency: "biweekly",
      status: "single",
      preTax401kAnnual: 7800,
    });
    expect(r.njTaxableIncome).toBe(69200);
    expect(r.stateTaxAnnual).toBe(2330.8);
  });
});

// ------------------------------------------------------------------ VERSION ---

describe("us-states-d metadata", () => {
  it("declares dataset version, tax year and verification date", () => {
    expect(US_STATES_D_DATASET_VERSION).toBe("us-states-d-2026.1");
    expect(US_STATES_D_TAX_YEAR).toBe(2026);
    expect(US_STATES_D_VERIFIED_AT).toBe("2026-12-11");
  });

  it("zero income returns zero tax and zero take-home", () => {
    const r = oregonPaycheck({ grossAnnual: 0, frequency: "biweekly", status: "single" });
    expect(r.stateTaxAnnual).toBe(0);
    expect(r.netAnnual).toBe(0);
    const nj = newJerseyPaycheck({ grossAnnual: 0, frequency: "biweekly", status: "single" });
    expect(nj.stateTaxAnnual).toBe(0);
    expect(nj.netAnnual).toBe(0);
  });
});
