/**
 * Job-offer comparison for the homepage.
 *
 * Each offer's monthly take-home is computed by the real engines — never
 * hard-coded. Federal withholding/FICA come from the shared US engine
 * (us-2026.1, IRS Pub. 15-T); state tax comes from that state's own
 * verified Tier A engine where one exists (CA, NC, SC, IN, OH, VA, MI,
 * MD, MO, OK, TN). No-income-tax states are $0. Every other state is
 * federal-only and flagged "not-modelled" — the comparison never invents
 * a state tax figure.
 */
import { calculatePaycheck, US_STATE_NAMES } from "./engine";
import {
  northCarolinaPaycheck,
  tennesseePaycheck,
  southCarolinaPaycheck,
  indianaPaycheck,
  ohioPaycheck,
  virginiaPaycheck,
  type StatePaycheckInput,
} from "./us-states-a";
import {
  calculateCaliforniaPaycheck,
  calculateMichiganPaycheck,
  calculateMarylandPaycheck,
  calculateMissouriPaycheck,
  calculateOklahomaPaycheck,
} from "./us-states-b";
import type { FilingStatus } from "./us-2026";

export type OfferStateStatus = "modelled" | "no-tax" | "not-modelled";

export interface OfferTakeHome {
  stateCode: string;
  stateName: string;
  grossMonthly: number;
  /** Monthly take-home pay (state tax included where modelled, $0 where no-tax). */
  netMonthly: number;
  stateTaxMonthly: number;
  status: OfferStateStatus;
  /** Slug of the state's own calculator page, or null when there is none. */
  statePage: string | null;
}

export interface JobOfferInput {
  salaryAnnual: number;
  status: FilingStatus;
  stateCode: string;
}

import { STATE_CALCULATOR_PAGES as STATE_PAGES } from "./state-pages";

/** Monthly take-home for one offer, using the real engines. */
export function offerTakeHome(input: JobOfferInput): OfferTakeHome {
  const code = input.stateCode.toUpperCase();
  const stateName = US_STATE_NAMES[code] ?? code;
  const base: StatePaycheckInput = {
    grossAnnual: input.salaryAnnual,
    frequency: "monthly",
    status: input.status,
  };
  const grossMonthly = Math.round((input.salaryAnnual / 12) * 100) / 100;

  const modelled: Record<string, () => { netPerPeriod: number; stateTaxPerPeriod: number }> = {
    CA: () => calculateCaliforniaPaycheck(base),
    NC: () => northCarolinaPaycheck(base),
    SC: () => southCarolinaPaycheck(base),
    IN: () => indianaPaycheck(base),
    OH: () => ohioPaycheck(base),
    VA: () => virginiaPaycheck(base),
    MI: () => calculateMichiganPaycheck(base),
    MD: () => calculateMarylandPaycheck(base),
    MO: () => calculateMissouriPaycheck(base),
    OK: () => calculateOklahomaPaycheck(base),
    TN: () => tennesseePaycheck(base),
  };

  const fn = modelled[code];
  if (fn) {
    const r = fn();
    return {
      stateCode: code,
      stateName,
      grossMonthly,
      netMonthly: r.netPerPeriod,
      stateTaxMonthly: r.stateTaxPerPeriod,
      status: "modelled",
      statePage: STATE_PAGES[code] ?? null,
    };
  }

  // Federal-only: $0 for no-income-tax states, flagged not-modelled otherwise.
  const federal = calculatePaycheck({
    countryCode: "US",
    taxYear: 2026,
    filingStatus: input.status,
    annualGross: input.salaryAnnual,
    frequency: "monthly",
    stateCode: code,
  });
  const noTax = federal.state?.status === "no-income-tax";
  return {
    stateCode: code,
    stateName,
    grossMonthly,
    netMonthly: federal.netPerPeriod,
    stateTaxMonthly: 0,
    status: noTax ? "no-tax" : "not-modelled",
    statePage: null,
  };
}

export interface OfferComparison {
  a: OfferTakeHome;
  b: OfferTakeHome;
  /** B minus A, per month. Positive means Offer B pays more take-home. */
  diffMonthly: number;
  /** Difference as a percentage of Offer A's monthly take-home. */
  diffPct: number;
}

export function compareOffers(a: JobOfferInput, b: JobOfferInput): OfferComparison {
  const ra = offerTakeHome(a);
  const rb = offerTakeHome(b);
  const diffMonthly = Math.round((rb.netMonthly - ra.netMonthly) * 100) / 100;
  const diffPct = ra.netMonthly > 0 ? Math.round((diffMonthly / ra.netMonthly) * 1000) / 10 : 0;
  return { a: ra, b: rb, diffMonthly, diffPct };
}
