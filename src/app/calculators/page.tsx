import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "All Calculators — Paycheck, Hourly, Overtime, Bonus & More",
  description:
    "Every Ceruv calculator in one place: take-home paycheck (2026 federal tax), hourly pay, overtime, salary-to-hourly, pay raise and bonus — free, no sign-up.",
};

const tools = [
  { name: "Paycheck calculator", desc: "Estimated take-home pay per paycheck — 2026 federal withholding, Social Security, Medicare, W-4 steps.", href: "/calculators/paycheck", tag: "MOST USED" },
  { name: "Canada paycheck calculator", desc: "Estimated take-home paycheque for 2026 — federal tax (CRA T4127), Ontario tax, CPP/CPP2 and EI, TD1 claim codes.", href: "/calculators/canada-paycheck", tag: "CANADA" },
  { name: "UK take-home pay calculator", desc: "Estimated take-home pay for 2026/27 — PAYE Income Tax for England, Wales, Northern Ireland and Scotland, Class 1 National Insurance, student loan and workplace pension.", href: "/calculators/uk-take-home-pay", tag: "UK" },
  { name: "Ireland take-home pay calculator", desc: "Estimated take-home pay for 2026 — Income Tax (PAYE) with SRCOP and tax credits, Universal Social Charge (USC) and PRSI Class A, with the MyFutureFund toggle.", href: "/calculators/ireland-take-home-pay", tag: "IRELAND" },
  { name: "Australia take-home pay calculator", desc: "Estimated take-home pay for financial year 2025–26 — ATO income tax, Low Income Tax Offset, Medicare levy with shade-in, marginal HELP/HECS repayment and the 12% Super Guarantee (display only).", href: "/calculators/australia-take-home-pay", tag: "NEW · AUSTRALIA" },
  { name: "Hourly pay calculator", desc: "Weekly and annual gross pay from your hourly rate, with automatic overtime over 40 hours.", href: "/calculators/hourly-pay", tag: "HOURLY" },
  { name: "Overtime calculator", desc: "Time-and-a-half and double time, plus the 2025–2028 qualified-overtime deduction at filing.", href: "/calculators/overtime", tag: "EXTRA HOURS" },
  { name: "Salary to hourly calculator", desc: "Salary to hourly rate — and hourly rate back to an annual salary — on your real schedule.", href: "/calculators/salary-to-hourly", tag: "COMPARE" },
  { name: "Pay raise calculator", desc: "What a raise is worth in gross and estimated take-home pay per paycheck.", href: "/calculators/pay-raise", tag: "NEW" },
  { name: "Bonus calculator", desc: "Bonus withholding: 22% flat vs aggregate method, and what you actually owe.", href: "/calculators/bonus", tag: "NEW" },
];

export default function CalculatorsIndex() {
  return (
    <>
      <header className="border-b border-[var(--line)] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
          <Link href="/" className="text-2xl font-black">ceruv<span className="text-[var(--clay)]">.</span></Link>
          <Link href="/" className="text-sm text-[var(--muted)] hover:text-[var(--ink)]">← Home</Link>
        </div>
      </header>
      <main className="mx-auto min-h-[70vh] max-w-5xl px-5 py-12">
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--clay)]">Ceruv calculators</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight">All calculators</h1>
        <p className="mt-3 max-w-2xl text-lg leading-7 text-[var(--muted)]">
          Ten tools for the pay questions people actually ask. The US paycheck calculator uses the verified 2026 federal tax engine, the Canada paycheck calculator uses the verified 2026 CRA T4127 engine (federal + Ontario), the UK take-home pay calculator uses the verified 2026/27 PAYE engine (England, Wales, Northern Ireland and Scotland), the Ireland take-home pay calculator uses the verified 2026 PAYE/USC/PRSI engine, and the Australia take-home pay calculator uses the verified 2025–26 ATO annual-liability engine; the others are gross-pay tools with the tax rules that apply to them, and say so.
        </p>
        <div className="mt-10 grid gap-3 md:grid-cols-2">
          {tools.map((t) => (
            <Link key={t.href} href={t.href} className="group flex min-h-[180px] flex-col justify-between rounded-[22px] border border-[var(--line)] bg-white p-6 transition-all hover:-translate-y-1 hover:border-[var(--ink)] md:p-8">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-[.16em] text-[var(--clay)]">CERUV</span>
                <span className="rounded-full bg-[var(--mint)] px-3 py-1.5 text-[9px] font-black tracking-[.14em] text-[var(--green-deep)]">{t.tag}</span>
              </div>
              <div className="mt-8 flex items-end justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-semibold tracking-[-.04em]">{t.name}</h2>
                  <p className="mt-2 max-w-sm text-sm leading-6 text-[var(--muted)]">{t.desc}</p>
                </div>
                <span className="text-2xl transition-transform group-hover:translate-x-1 group-hover:-translate-y-1">↗</span>
              </div>
            </Link>
          ))}
        </div>
        <p className="mt-8 text-sm leading-6 text-[var(--muted)]">
          Country coverage: United States federal tax, Canada (federal + Ontario), the United Kingdom (PAYE 2026/27), Ireland (PAYE/USC/PRSI 2026) and Australia (ATO annual liability, financial year 2025–26) are implemented. Singapore, Germany, France, Netherlands, Italy, Spain, India, Japan, Brazil and Mexico are research-complete with engines pending — no estimate is shown for them rather than a fabricated one. Quebec is not supported yet. See the <Link href="/methodology" className="underline">methodology page</Link>.
        </p>
      </main>
      <footer className="border-t border-[var(--line)] bg-white px-5 py-8 text-center text-xs text-[var(--muted)]">© {new Date().getFullYear()} Ceruv · Estimates only — not tax or legal advice.</footer>
    </>
  );
}
