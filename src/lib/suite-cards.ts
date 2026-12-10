/**
 * The 8-card suite — copy, badges, tags and CTAs exactly as designed
 * (supplied screenshot). Every card links to a real page that exists today.
 */
export type SuiteCategory =
  | "Paycheck & Take-Home"
  | "Salary & Hourly"
  | "Overtime & Hours"
  | "Taxes & Deductions"
  | "Gross vs. Net";

export type SuiteCardData = {
  name: string;
  desc: string;
  tags: string[];
  cta: string;
  href: string;
  badge?: string;
  category: SuiteCategory;
};

export const SUITE_CARDS: SuiteCardData[] = [
  {
    name: "Paycheck Calculator",
    desc: "Calculate net take-home pay, federal & state tax withholdings, and deductions.",
    tags: ["Gross to Net", "Federal/State Tax", "FICA Deductions"],
    cta: "Start Free Calculation",
    href: "/calculators/paycheck",
    badge: "Popular · 2026 Updated",
    category: "Paycheck & Take-Home",
  },
  {
    name: "Salary Calculator",
    desc: "Convert annual salary into bi-weekly, semi-monthly, or hourly breakdown.",
    tags: ["Annual to Hourly", "Period Breakdowns", "Net Estimation"],
    cta: "Calculate Salary",
    href: "/calculators/paycheck",
    category: "Salary & Hourly",
  },
  {
    name: "Hourly Pay Calculator",
    desc: "Determine take-home earnings based on hourly wage, hours worked, and overtime.",
    tags: ["Hourly Rate", "Multi-rate Wages", "Net Take-Home"],
    cta: "Calculate Hourly",
    href: "/calculators/hourly-pay",
    category: "Salary & Hourly",
  },
  {
    name: "Overtime Calculator",
    desc: "Calculate time-and-a-half, double-time, and bonus overtime earnings easily.",
    tags: ["1.5x / 2.0x Rates", "Shift Differential", "Total Pay"],
    cta: "Calculate Overtime",
    href: "/calculators/overtime",
    category: "Overtime & Hours",
  },
  {
    name: "Take-Home Pay Calculator",
    desc: "Get an itemized view of what lands in your bank account after all withholdings.",
    tags: ["Net Income", "Itemized Deductions", "Pay Period View"],
    cta: "View Take-Home",
    href: "/calculators/paycheck",
    category: "Paycheck & Take-Home",
  },
  {
    name: "Tax Calculator",
    desc: "Estimate federal income tax, state withholdings, FICA, and deduction brackets.",
    tags: ["Tax Bracket", "Federal & State", "FICA Breakdown"],
    cta: "Estimate Taxes",
    href: "/calculators/paycheck-tax",
    badge: "2026 Tax Tables",
    category: "Taxes & Deductions",
  },
  {
    name: "Salary-to-Hourly Calculator",
    desc: "Instantly convert your yearly salary into an exact equivalent hourly wage.",
    tags: ["Annual to Hourly", "Standard 2,080 Hours", "Custom Schedule"],
    cta: "Convert Now",
    href: "/calculators/salary-to-hourly",
    category: "Salary & Hourly",
  },
  {
    name: "Gross-to-Net Calculator",
    desc: "Find your exact net paycheck after taxes and voluntary retirement/health deductions.",
    tags: ["Pre-Tax Deductions", "FICA & Taxes", "Net Results"],
    cta: "Calculate Net Pay",
    href: "/calculators/paycheck-tax",
    category: "Gross vs. Net",
  },
];
