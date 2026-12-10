/**
 * US states with their own verified Ceruv paycheck calculator page.
 * 11 state pages: the 10 taxed states with a Tier A engine plus
 * Tennessee, which has its own page but is a no-income-tax ($0) state.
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
};

/** The 10 taxed states with a verified state calculator. */
export const TAXED_STATE_CODES = ["CA", "NC", "SC", "IN", "OH", "VA", "MI", "MD", "MO", "OK"];
