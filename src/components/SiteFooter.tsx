import Link from "next/link";

const US_TOOLS = [
  { href: "/calculators/paycheck", name: "Paycheck calculator" },
  { href: "/calculators/hourly-pay", name: "Hourly pay calculator" },
  { href: "/calculators/overtime", name: "Overtime calculator" },
  { href: "/calculators/salary-to-hourly", name: "Salary to hourly calculator" },
  { href: "/calculators/pay-raise", name: "Pay raise calculator" },
  { href: "/calculators/bonus", name: "Bonus calculator" },
];

const AMERICAS = [
  { href: "/calculators/canada-paycheck", name: "Canada take-home pay" },
  { href: "/calculators/brazil-take-home-pay", name: "Brazil take-home pay" },
  { href: "/calculators/mexico-take-home-pay", name: "Mexico take-home pay" },
];

const EUROPE = [
  { href: "/calculators/uk-take-home-pay", name: "UK take-home pay" },
  { href: "/calculators/ireland-take-home-pay", name: "Ireland take-home pay" },
  { href: "/calculators/germany-take-home-pay", name: "Germany take-home pay" },
  { href: "/calculators/france-take-home-pay", name: "France take-home pay" },
  { href: "/calculators/netherlands-take-home-pay", name: "Netherlands take-home pay" },
  { href: "/calculators/italy-take-home-pay", name: "Italy take-home pay" },
  { href: "/calculators/spain-take-home-pay", name: "Spain take-home pay" },
];

const ASIA_PACIFIC = [
  { href: "/calculators/australia-take-home-pay", name: "Australia take-home pay" },
  { href: "/calculators/singapore-take-home-pay", name: "Singapore take-home pay" },
  { href: "/calculators/india-take-home-pay", name: "India take-home pay" },
  { href: "/calculators/japan-take-home-pay", name: "Japan take-home pay" },
];

function LinkColumn({ title, links }: { title: string; links: { href: string; name: string }[] }) {
  return (
    <div>
      <h2 className="text-xs font-black uppercase tracking-[.18em] text-white/45">{title}</h2>
      <ul className="mt-4 space-y-2.5 text-sm">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-white/70 transition-colors hover:text-white">
              {l.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-[var(--ink)] text-white">
      <div className="mx-auto max-w-[1240px] px-5 py-14 md:px-8 md:py-16">
        <div className="grid gap-10 md:grid-cols-[1.2fr_1fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" aria-label="Ceruv home" className="text-[25px] font-black leading-none tracking-[-1.8px]">
              ceruv<span className="text-[var(--clay)]">.</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-white/60">
              Pay, made clearer. Take-home pay calculators for 15 countries, built on versioned 2026 tax rules with named official sources.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-2 text-[11px] font-bold uppercase tracking-[.14em] text-white/65">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--green)]" />
              15 countries · 2026 rules · Verified against official sources
            </p>
          </div>
          <LinkColumn title="US tools" links={US_TOOLS} />
          <LinkColumn title="Americas" links={AMERICAS} />
          <LinkColumn title="Europe" links={EUROPE} />
          <LinkColumn title="Asia-Pacific" links={ASIA_PACIFIC} />
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/calculators" className="font-semibold text-white/80 hover:text-white">All calculators</Link>
            <Link href="/methodology" className="font-semibold text-white/80 hover:text-white">Methodology &amp; sources</Link>
            <Link href="/" className="font-semibold text-white/80 hover:text-white">Home</Link>
          </div>
          <p className="text-xs text-white/45">Estimates only — not tax or legal advice.</p>
        </div>
        <div className="mt-6 flex flex-col gap-2 text-xs text-white/40 md:flex-row md:items-center md:justify-between">
          <span>© {new Date().getFullYear()} Ceruv. Built for clearer pay decisions.</span>
          <span>Free to use · No sign-up · Your numbers stay in your browser</span>
        </div>
      </div>
    </footer>
  );
}
