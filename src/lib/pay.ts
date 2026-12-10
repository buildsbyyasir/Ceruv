/**
 * Backwards-compatible re-exports.
 * Gross-pay logic now lives in the shared engine (src/lib/tax/engine.ts)
 * and money helpers in src/lib/money.ts. Existing imports keep working.
 */
export { grossPay } from "./tax/engine";
export { formatUSD, type Frequency } from "./money";
