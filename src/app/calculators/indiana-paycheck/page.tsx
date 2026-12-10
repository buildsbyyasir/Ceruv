import type { Metadata } from "next";
import IndianaPaycheckCalculator from "./IndianaPaycheckCalculator";

export const metadata: Metadata = {
  title: "Indiana Paycheck Calculator — Take-Home Pay | Ceruv",
  description:
    "Work out your Indiana take-home pay. Enter your salary or hourly pay, pay frequency and county to see your net pay per paycheck and per year.",
};

export default function Page() {
  return <IndianaPaycheckCalculator />;
}
