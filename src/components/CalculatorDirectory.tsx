import Link from "next/link";

export type DirectoryEntry = {
  name: string;
  desc: string;
  href: string;
  tag: string;
};

export type DirectoryGroup = {
  id: string;
  title: string;
  blurb: string;
  entries: DirectoryEntry[];
};

export const DIRECTORY_GROUPS: DirectoryGroup[] = [
  {
    id: "us-tools",
    title: "US tools",
    blurb: "Paycheck, hourly and overtime questions for the United States — federal 2026 rules, line by line.",
    entries: [
      { name: "Paycheck calculator", desc: "Estimated take-home pay per paycheck — 2026 federal withholding, Social Security, Medicare and W-4 steps.", href: "/calculators/paycheck", tag: "MOST USED" },
      { name: "Hourly pay calculator", desc: "Weekly and annual gross pay from your hourly rate, with automatic overtime over 40 hours.", href: "/calculators/hourly-pay", tag: "HOURLY" },
      { name: "Overtime calculator", desc: "Time-and-a-half and double time, plus the 2025–2028 qualified-overtime deduction at filing.", href: "/calculators/overtime", tag: "EXTRA HOURS" },
      { name: "Salary to hourly calculator", desc: "Salary to hourly rate — and hourly rate back to an annual salary — on your real schedule.", href: "/calculators/salary-to-hourly", tag: "COMPARE" },
      { name: "Pay raise calculator", desc: "What a raise is worth in gross and estimated take-home pay per paycheck.", href: "/calculators/pay-raise", tag: "NEW" },
      { name: "Bonus calculator", desc: "Bonus withholding: 22% flat vs aggregate method, and what you actually owe.", href: "/calculators/bonus", tag: "NEW" },
      { name: "Biweekly paycheck calculator", desc: "Take-home pay on a biweekly schedule — per-paycheck withholding, YTD Social Security cap, and the 27-paycheck year.", href: "/calculators/biweekly-paycheck", tag: "BIWEEKLY" },
      { name: "Paycheck tax calculator", desc: "Every tax line on one paycheck — federal withholding, Social Security, Medicare and Additional Medicare, with liability shown separately.", href: "/calculators/paycheck-tax", tag: "TAX LINES" },
      { name: "Weighted average overtime calculator", desc: "Overtime premium when you work at two or more hourly rates in one week — the FLSA weighted-average rate, not a guess.", href: "/calculators/weighted-average-overtime", tag: "MULTI-RATE" },
      { name: "California overtime calculator", desc: "California daily overtime — 1.5× over 8 hours, 2× over 12, and the 7th-day rules — with take-home pay after tax.", href: "/calculators/california-overtime", tag: "CALIFORNIA" },
    ],
  },
  {
    id: "us-states",
    title: "US state paycheck calculators",
    blurb: "Take-home pay with state tax included — each state on its own verified 2026 rules, federal withholding and liability shown separately.",
    entries: [
      { name: "California paycheck calculator", desc: "Estimated take-home pay — EDD Method B withholding, FTB schedules, and SDI at 1.3% with no cap.", href: "/calculators/california-paycheck", tag: "CALIFORNIA" },
      { name: "North Carolina paycheck calculator", desc: "Estimated take-home pay — flat 4.25% state tax, NC-30 withholding, and the standard deduction.", href: "/calculators/north-carolina-paycheck", tag: "NORTH CAROLINA" },
      { name: "Tennessee paycheck calculator", desc: "Estimated take-home pay — Tennessee has no broad-based tax on wage income, so state tax is $0.", href: "/calculators/tennessee-paycheck", tag: "TENNESSEE" },
      { name: "South Carolina paycheck calculator", desc: "Estimated take-home pay — Act 110 rates for 2026, with WH-1603F withholding and annual liability shown separately.", href: "/calculators/south-carolina-paycheck", tag: "SOUTH CAROLINA" },
      { name: "Indiana paycheck calculator", desc: "Estimated take-home pay — flat 2.95% state tax plus county withholding from all 92 counties.", href: "/calculators/indiana-paycheck", tag: "INDIANA" },
      { name: "Ohio paycheck calculator", desc: "Estimated take-home pay — flat 2.75% above $26,050 with the $332 base charge and exemption tiers.", href: "/calculators/ohio-paycheck", tag: "OHIO" },
      { name: "Virginia paycheck calculator", desc: "Estimated take-home pay — graduated rates with the Tax Table to $98,356 and the Spouse Tax Adjustment.", href: "/calculators/virginia-paycheck", tag: "VIRGINIA" },
      { name: "Michigan paycheck calculator", desc: "Estimated take-home pay — flat 4.25% state tax, plus Detroit and Grand Rapids city tax where it applies.", href: "/calculators/michigan-paycheck", tag: "MICHIGAN" },
      { name: "Maryland paycheck calculator", desc: "Estimated take-home pay — state schedules 2%–6.50% plus local tax from all 24 counties.", href: "/calculators/maryland-paycheck", tag: "MARYLAND" },
      { name: "Missouri paycheck calculator", desc: "Estimated take-home pay — Missouri withholding formula with St. Louis and Kansas City earnings tax.", href: "/calculators/missouri-paycheck", tag: "MISSOURI" },
      { name: "Oklahoma paycheck calculator", desc: "Estimated take-home pay — rates 0% / 2.5% / 3.5% / 4.5% with OW-2 withholding shown separately from liability.", href: "/calculators/oklahoma-paycheck", tag: "OKLAHOMA" },
    ],
  },
  {
    id: "americas",
    title: "Take-home pay — Americas",
    blurb: "Net pay for Canada, Brazil and Mexico, each on its own verified 2026 engine — never one country's rules applied to another.",
    entries: [
      { name: "Canada paycheck calculator", desc: "Estimated take-home paycheque — federal tax (CRA T4127), Ontario tax, CPP/CPP2 and EI.", href: "/calculators/canada-paycheck", tag: "CANADA" },
      { name: "Brazil take-home pay calculator", desc: "Estimated salário líquido — progressive INSS, monthly IRRF with the Lei 15.270 reduction, 13th salary and vacation month.", href: "/calculators/brazil-take-home-pay", tag: "BRAZIL" },
      { name: "Mexico take-home pay calculator", desc: "Estimated sueldo neto — ISR from the Anexo 8 tariffs, subsidio para el empleo, IMSS and aguinaldo.", href: "/calculators/mexico-take-home-pay", tag: "MEXICO" },
    ],
  },
  {
    id: "europe",
    title: "Take-home pay — Europe",
    blurb: "Net pay for seven European countries, from PAYE to Lohnsteuer to IRPF — each with its own regional rules where they matter.",
    entries: [
      { name: "UK take-home pay calculator", desc: "Estimated take-home pay for 2026/27 — PAYE Income Tax for England, Wales, Northern Ireland and Scotland, National Insurance and student loan.", href: "/calculators/uk-take-home-pay", tag: "UK" },
      { name: "Ireland take-home pay calculator", desc: "Estimated take-home pay — Income Tax (PAYE) with SRCOP and credits, Universal Social Charge and PRSI Class A.", href: "/calculators/ireland-take-home-pay", tag: "IRELAND" },
      { name: "Germany take-home pay calculator", desc: "Estimated Nettogehalt — Lohnsteuer by Steuerklasse (machine PAP), Solidaritätszuschlag, church tax and social insurance.", href: "/calculators/germany-take-home-pay", tag: "GERMANY" },
      { name: "France take-home pay calculator", desc: "Estimated salaire net après impôt — barème 2026 with quotient familial, employee contributions and prélèvement à la source.", href: "/calculators/france-take-home-pay", tag: "FRANCE" },
      { name: "Netherlands take-home pay calculator", desc: "Estimated netto salaris — Box 1 tax with heffingskortingen, the vakantiegeld toggle and the optional 30% ruling.", href: "/calculators/netherlands-take-home-pay", tag: "NETHERLANDS" },
      { name: "Italy take-home pay calculator", desc: "Estimated stipendio netto — IRPEF 23% / 33% / 43%, detrazioni, cuneo fiscale and INPS, plus regional and municipal surcharges.", href: "/calculators/italy-take-home-pay", tag: "ITALY" },
      { name: "Spain take-home pay calculator", desc: "Estimated salario neto — IRPF state scale plus five verified autonomous scales, mínimo personal and the 14 pagas split.", href: "/calculators/spain-take-home-pay", tag: "SPAIN" },
    ],
  },
  {
    id: "asia-pacific",
    title: "Take-home pay — Asia-Pacific",
    blurb: "Net pay for Australia, Singapore, India and Japan — different tax years, different withholding, each modelled on its own rules.",
    entries: [
      { name: "Australia take-home pay calculator", desc: "Estimated take-home pay for FY 2025–26 — ATO income tax, Low Income Tax Offset, Medicare levy and HELP/HECS repayment.", href: "/calculators/australia-take-home-pay", tag: "AUSTRALIA" },
      { name: "Singapore take-home pay calculator", desc: "Estimated take-home pay for YA2026 — IRAS income tax and CPF. Tax is billed the following year, never withheld monthly.", href: "/calculators/singapore-take-home-pay", tag: "SINGAPORE" },
      { name: "India take-home pay calculator", desc: "Estimated in-hand salary for FY 2025–26 — new vs old regime side by side, §87A rebate, EPF, ESI and professional tax.", href: "/calculators/india-take-home-pay", tag: "INDIA" },
      { name: "Japan take-home pay calculator", desc: "Estimated tedori — national income tax plus reconstruction surtax, resident tax, social insurance and banded overtime.", href: "/calculators/japan-take-home-pay", tag: "JAPAN" },
    ],
  },
];

export const DIRECTORY_TOTAL = DIRECTORY_GROUPS.reduce((n, g) => n + g.entries.length, 0);

function CalculatorCard({ entry }: { entry: DirectoryEntry }) {
  return (
    <Link
      href={entry.href}
      className="group flex min-h-[190px] flex-col justify-between rounded-[22px] border border-[var(--line)] bg-[var(--surface)] p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[var(--ink)] hover:shadow-[0_18px_45px_rgba(23,35,31,.08)] md:p-7"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-bold tracking-[.16em] text-[var(--clay)]">CERUV</span>
        <span className="rounded-full bg-[var(--mint)] px-3 py-1.5 text-[9px] font-black tracking-[.14em] text-[var(--green-deep)]">
          {entry.tag}
        </span>
      </div>
      <div className="mt-8 flex items-end justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold tracking-[-.03em] md:text-2xl">{entry.name}</h3>
          <p className="mt-2 max-w-sm text-sm leading-6 text-[var(--muted)]">{entry.desc}</p>
        </div>
        <span aria-hidden="true" className="shrink-0 text-2xl transition-transform group-hover:-translate-y-1 group-hover:translate-x-1">
          ↗
        </span>
      </div>
    </Link>
  );
}

export function CalculatorDirectory() {
  return (
    <div>
      {DIRECTORY_GROUPS.map((group) => (
        <section key={group.id} id={group.id} aria-labelledby={`${group.id}-heading`} className="mt-12 first:mt-10">
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[.22em] text-[var(--clay)]">
                {group.entries.length} calculator{group.entries.length === 1 ? "" : "s"}
              </p>
              <h2 id={`${group.id}-heading`} className="mt-2 text-2xl font-semibold tracking-[-.04em] md:text-3xl">
                {group.title}
              </h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-[var(--muted)]">{group.blurb}</p>
          </div>
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {group.entries.map((entry) => (
              <CalculatorCard key={entry.href} entry={entry} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
