import type { Metadata } from "next";
import CompareCalculator from "./CompareCalculator";

export const metadata: Metadata = {
  title: "Compare Job Offers & Salaries | Ceruv",
  description:
    "Compare two job offers side-by-side for 2026: net take-home pay, federal and state taxes, bonuses, 401(k) contributions and employer matches — computed live by the verified Ceruv engines.",
};

export default function Page() {
  return <CompareCalculator />;
}
