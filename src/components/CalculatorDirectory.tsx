import Link from "next/link";
import { COUNTRIES, type CountryCode } from "@/lib/geo";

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

/** Main calculator page for each country. */
const COUNTRY_HREFS: Record<CountryCode, string> = {
  US: "/calculators/paycheck",
  CA: "/calculators/canada-paycheck",
  GB: "/calculators/uk-take-home-pay",
  IE: "/calculators/ireland-take-home-pay",
  AU: "/calculators/australia-take-home-pay",
  SG: "/calculators/singapore-take-home-pay",
  DE: "/calculators/germany-take-home-pay",
  FR: "/calculators/france-take-home-pay",
  NL: "/calculators/netherlands-take-home-pay",
  IT: "/calculators/italy-take-home-pay",
  ES: "/calculators/spain-take-home-pay",
  IN: "/calculators/india-take-home-pay",
  JP: "/calculators/japan-take-home-pay",
  BR: "/calculators/brazil-take-home-pay",
  MX: "/calculators/mexico-take-home-pay",
};

function getCountryEntry(countryCode: CountryCode): DirectoryEntry {
  const href = COUNTRY_HREFS[countryCode];
  for (const group of DIRECTORY_GROUPS) {
    const entry = group.entries.find((e) => e.href === href);
    if (entry) return entry;
  }
  throw new Error(`No directory entry for country ${countryCode}`);
}

/**
 * What a visitor from `countryCode` is shown. The US sees the six US
 * tools; every other country sees only its own take-home calculator.
 * Other countries' calculators are never listed.
 */
export function getScopedGroups(countryCode: CountryCode): DirectoryGroup[] {
  if (countryCode === "US") {
    return [DIRECTORY_GROUPS[0]];
  }
  const entry = getCountryEntry(countryCode);
  return [
    {
      id: "country",
      title: `Take-home pay — ${COUNTRIES[countryCode].name}`,
      blurb: entry.desc,
      entries: [entry],
    },
  ];
}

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

export function CalculatorDirectory({ countryCode }: { countryCode: CountryCode }) {
  return (
    <div>
      {getScopedGroups(countryCode).map((group) => (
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
