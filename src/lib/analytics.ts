/**
 * GA4 event scaffolding for Ceruv calculators — env-gated and inert by default.
 *
 * NOTHING is sent unless BOTH of these are true:
 *   1. process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID is set (no ID exists yet —
 *      the owner must supply a real Measurement ID), AND
 *   2. window.gtag exists (no gtag script tag is added anywhere in this repo).
 *
 * Privacy: only event names, the calculator slug, and a fixed action detail
 * (e.g. download format) are ever sent. NEVER pass user-entered values —
 * no salaries, no tax amounts, no PII — to trackCalculatorEvent.
 */

export type CalculatorEventAction =
  | "calculator_view"
  | "calculator_complete"
  | "calculator_reset"
  | "calculator_result_copy"
  | "calculator_result_download"
  | "calculator_cta_click";

export type CalculatorEventParams = {
  /** Calculator slug, e.g. "paycheck". Defaults to "unknown". */
  calculator?: string;
  /** Fixed, non-PII detail only, e.g. download format "png" / "csv" or CTA "share". */
  detail?: string;
};

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function isAnalyticsEnabled(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID) && typeof window.gtag === "function";
}

/**
 * Send one GA4 event. No-op (inert) when analytics is not enabled.
 * `params` must contain no user-entered values and no PII.
 */
export function trackCalculatorEvent(action: CalculatorEventAction, params: CalculatorEventParams = {}): void {
  if (!isAnalyticsEnabled()) return;
  const calculator = params.calculator ?? "unknown";
  window.gtag!("event", action, {
    calculator,
    ...(params.detail ? { detail: params.detail } : {}),
  });
}
