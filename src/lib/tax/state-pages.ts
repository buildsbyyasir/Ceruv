/**
 * US states with their own verified Ceruv paycheck calculator page.
 * 20 state pages: the 17 taxed states with a Tier A/B engine plus
 * Tennessee, Texas and Florida, which have their own pages but are
 * no-income-tax ($0) states.
 */

/** States with their own verified Ceruv paycheck calculator (slug, no leading slash). */
export const STATE_CALCULATOR_PAGES: Record<string, string> = {
  CA: "california-paycheck",
  NC: "north-carolina-paycheck",
  SC: "south-carolina-paycheck",
  IN: "indiana-paycheck",
  OH: "ohio-paycheck",
  VA: "virginia-paycheck",
  MI: "michigan-paycheck",
  MD: "maryland-paycheck",
  MO: "missouri-paycheck",
  OK: "oklahoma-paycheck",
  TN: "tennessee-paycheck",
  TX: "texas-paycheck",
  FL: "florida-paycheck",
  IL: "illinois-paycheck",
  GA: "georgia-paycheck",
  CO: "colorado-paycheck",
  OR: "oregon-paycheck",
  MN: "minnesota-paycheck",
  PA: "pennsylvania-paycheck",
  NJ: "new-jersey-paycheck",
};

/** The 17 taxed states with a verified state calculator. */
export const TAXED_STATE_CODES = ["CA", "NC", "SC", "IN", "OH", "VA", "MI", "MD", "MO", "OK", "IL", "GA", "CO", "OR", "MN", "PA", "NJ"];
