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
  { name: "Australia take-home pay calculator", desc: "Estimated take-home pay for financial year 2025–26 — ATO income tax, Low Income Tax Offset, Medicare levy with shade-in, marginal HELP/HECS repayment and the 12% Super Guarantee (display only).", href: "/calculators/australia-take-home-pay", tag: "AUSTRALIA" },
  { name: "Singapore take-home pay calculator", desc: "Estimated take-home pay for Year of Assessment 2026 — IRAS income tax on chargeable income, the $80,000 relief cap and CPF 2026 rates. Tax is NOT withheld monthly — see 'in bank each month' and 'set aside for tax' separately.", href: "/calculators/singapore-take-home-pay", tag: "SINGAPORE" },
  { name: "Germany take-home pay calculator", desc: "Estimated take-home pay (Nettogehalt) for 2026 — Lohnsteuer by Steuerklasse (machine PAP), Solidaritätszuschlag, optional church tax and employee social insurance (RV, AV, KV, PV), with Minijob/Midijob handling.", href: "/calculators/germany-take-home-pay", tag: "GERMANY" },
  { name: "France take-home pay calculator", desc: "Estimated take-home pay (salaire net après impôt) for 2026 — barème 2026 with quotient familial, plafonnement and décote, employee social contributions (vieillesse, Agirc-Arrco, CSG/CRDS) and the prélèvement à la source (taux personnalisé vs taux neutre), with the date-aware SMIC and banded overtime.", href: "/calculators/france-take-home-pay", tag: "FRANCE" },
  { name: "Netherlands take-home pay calculator", desc: "Estimated take-home pay (netto salaris) for 2026 — Box 1 tax (35.75% / 37.56% / 49.50%) with the algemene heffingskorting and arbeidskorting, the vakantiegeld incl./excl. toggle (8%), the optional 30% ruling and your pension contribution. No Zvw 4.85% or WW/WIA employee deduction.", href: "/calculators/netherlands-take-home-pay", tag: "NETHERLANDS" },
  { name: "Italy take-home pay calculator", desc: "Estimated take-home pay (stipendio netto) for 2026 — IRPEF 23% / 33% / 43%, detrazione per lavoro dipendente, cuneo fiscale, trattamento integrativo, INPS 9.19% and the regional and municipal surcharges (withheld the following year — explained, not hidden).", href: "/calculators/italy-take-home-pay", tag: "ITALY" },
  { name: "Spain take-home pay calculator", desc: "Estimated take-home pay (salario neto) for 2026 — IRPF state scale plus the verified autonomous scales of Andalucía, Cataluña, Galicia, Madrid and the Comunitat Valenciana, the mínimo personal y familiar, the art. 20 reduction, the DA 61ª low-income deduction, employee Social Security 6.50% and the AEAT retención vs the annual liability, with the 14 pagas split explained.", href: "/calculators/spain-take-home-pay", tag: "SPAIN" },
  { name: "India take-home pay calculator", desc: "Estimated in-hand salary for FY 2025–26 (AY 2026–27) — new regime (s.115BAC) vs old regime side by side, §87A rebate with marginal relief, surcharge with marginal relief, 4% cess, EPF 12% with the ₹25,000/month ceiling and capped/full toggle, ESI 0.75%, professional tax for five verified states and the HRA exemption (Rule 2A).", href: "/calculators/india-take-home-pay", tag: "INDIA" },
  { name: "Japan take-home pay calculator", desc: "Estimated take-home pay (tedori) for calendar 2026 — national income tax 5–45% + 2.1% reconstruction surtax (NTA No.2260), employment income deduction (min ¥740,000) and basic deduction (¥1,040,000), resident tax 10% on prior-year income with the first-year ¥0 rule, social insurance (Kyōkai Kenpo health, pension, care, employment insurance) and banded overtime (+25% / +50% beyond 60 h / +35% rest-day / +25% night), plus the non-resident flat 20.42% mode.", href: "/calculators/japan-take-home-pay", tag: "JAPAN" },
  { name: "Brazil take-home pay calculator", desc: "Estimated take-home pay (salário líquido) for calendar 2026 — progressive INSS to the R$ 8,475.55 ceiling, monthly IRRF with the R$ 607.20 simplified discount and the Lei 15.270/2025 reduction (computed on the gross salary, as Receita Federal's own examples confirm), FGTS 8% as an employer deposit (never a deduction), the 13th salary with its two instalments, the vacation month (salary + 1/3) and banded overtime (+50%, double on Sundays and holidays, +20% at night), with the date-aware EC 141/2026 divisor (220 Jan–Nov, 210 Dec).", href: "/calculators/brazil-take-home-pay", tag: "NEW · BRAZIL" },
  { name: "Mexico take-home pay calculator", desc: "Estimated take-home pay (sueldo neto) for calendar 2026 — ISR withholding from the Anexo 8 tariff for your pay period (monthly, quincenal or weekly — each table read row-for-row from the SAT's own PDF), the subsidio para el empleo ($535.65/month, a cliff at $11,492.66), employee IMSS at 2.375% of the SBC + 0.40% above 3 UMA, the minimum-wage exemption, the 2026 overtime bands (first 9 h/week double, next 4 h triple) and the aguinaldo (min. 15 days, exempt up to 30 UMA).", href: "/calculators/mexico-take-home-pay", tag: "NEW · MEXICO" },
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
          Twenty tools for the pay questions people actually ask. The US paycheck calculator uses the verified 2026 federal tax engine, the Canada paycheck calculator uses the verified 2026 CRA T4127 engine (federal + Ontario), the UK take-home pay calculator uses the verified 2026/27 PAYE engine (England, Wales, Northern Ireland and Scotland), the Ireland take-home pay calculator uses the verified 2026 PAYE/USC/PRSI engine, the Australia take-home pay calculator uses the verified 2025–26 ATO annual-liability engine, the Singapore take-home pay calculator uses the verified YA2026 IRAS/CPF engine (tax is billed by IRAS the following year, never withheld monthly), the Germany take-home pay calculator uses the verified 2026 machine-PAP Lohnsteuer engine (Steuerklassen I–V, Soli, church tax, social insurance), the France take-home pay calculator uses the verified 2026 barème engine (quotient familial, plafonnement, décote, PAS personnalisé vs taux neutre), the Netherlands take-home pay calculator uses the verified 2026 Box 1 engine (heffingskortingen, vakantiegeld incl./excl. toggle, optional 30% ruling), the Italy take-home pay calculator uses the verified 2026 IRPEF engine (23% / 33% / 43%, detrazioni, cuneo fiscale, trattamento integrativo, INPS and the regional/municipal surcharges with their following-year withholding), the Spain take-home pay calculator uses the verified 2026 IRPF engine (state scale plus the five verified CCAA scales, mínimo personal y familiar, art. 20 reduction, DA 61ª deduction, Social Security 6.50% and the AEAT retención vs the annual liability, with the 14 pagas split), the India take-home pay calculator uses the verified FY 2025–26 engine (new vs old regime side by side, §87A rebate with marginal relief, surcharge with marginal relief, 4% cess, EPF 12% with the ₹25,000/month ceiling, ESI 0.75% and professional tax for five verified states), and the Japan take-home pay calculator uses the verified calendar-2026 engine (national income tax 5–45% + 2.1% reconstruction surtax, employment income deduction and basic deduction for 2026–27, resident tax 10% on prior-year income with the first-year ¥0 rule, social insurance and banded overtime, plus the non-resident flat 20.42% mode), the Brazil take-home pay calculator uses the verified calendar-2026 CLT engine (progressive INSS, monthly IRRF, the Lei 15.270/2025 reduction computed on the gross salary, the 13th salary and the vacation month), and the Mexico take-home pay calculator uses the verified calendar-2026 asalariado engine (Anexo 8 ISR tariffs per pay period, the subsidio para el empleo cliff, employee IMSS on the SBC, the minimum-wage exemption, the 2026 overtime bands and the aguinaldo); the others are gross-pay tools with the tax rules that apply to them, and say so.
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
          Country coverage: United States federal tax, Canada (federal + Ontario), the United Kingdom (PAYE 2026/27), Ireland (PAYE/USC/PRSI 2026), Australia (ATO annual liability, financial year 2025–26), Singapore (IRAS/CPF, Year of Assessment 2026), Germany (machine-PAP Lohnsteuer, calendar 2026), France (barème 2026, calendar 2026), the Netherlands (Box 1, calendar 2026), Italy (IRPEF, calendar 2026), Spain (IRPF, calendar 2026 — five verified CCAA scales plus the reference scale), India (FY 2025–26, AY 2026–27 — new vs old regime, EPF, ESI, professional tax), Japan (calendar 2026 — national income tax, resident tax, social insurance, banded overtime, non-resident flat 20.42%), Brazil (calendar 2026 — CLT, INSS, IRRF, 13th salary, vacation month) and Mexico (calendar 2026 — ISR Anexo 8 tariffs, subsidio para el empleo, IMSS, aguinaldo) are implemented. All 15 countries are now implemented — no estimate is shown for a country whose engine is pending rather than a fabricated one. Quebec is not supported yet. See the <Link href="/methodology" className="underline">methodology page</Link>.
        </p>
      </main>
      <footer className="border-t border-[var(--line)] bg-white px-5 py-8 text-center text-xs text-[var(--muted)]">© {new Date().getFullYear()} Ceruv · Estimates only — not tax or legal advice.</footer>
    </>
  );
}
