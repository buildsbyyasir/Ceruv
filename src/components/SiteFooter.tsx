import Link from "next/link";
import Image from "next/image";

const CALCULATORS = [
  { href: "/calculators/paycheck", name: "Paycheck Calculator" },
  { href: "/calculators/salary-to-hourly", name: "Salary Calculator" },
  { href: "/calculators/hourly-pay", name: "Hourly Pay Calculator" },
  { href: "/calculators/overtime", name: "Overtime Calculator" },
  { href: "/calculators/pay-raise", name: "Pay Raise Calculator" },
  { href: "/calculators/bonus", name: "Bonus Calculator" },
  { href: "/calculators", name: "All 35 calculators" },
];

const RESOURCES = [
  { href: "/guides", name: "Guides & educational resources" },
  { href: "/guides/understanding-paychecks", name: "Understanding paychecks" },
  { href: "/guides/gross-vs-net-pay", name: "Gross pay vs net pay" },
  { href: "/guides/overtime-pay-rules", name: "Overtime pay rules" },
  { href: "/methodology", name: "Methodology & sources" },
  { href: "/sitemap.xml", name: "Sitemap" },
];

const COMPANY = [
  { href: "/", name: "Home" },
  { href: "/calculators", name: "All calculators" },
  { href: "/guides", name: "Guides" },
  { href: "/methodology", name: "Methodology" },
];

const LEGAL = [
  { href: "/legal/privacy", name: "Privacy Policy" },
  { href: "/legal/terms", name: "Terms of Use" },
  { href: "/methodology", name: "Methodology & sources" },
];

function LinkColumn({ title, links }: { title: string; links: { href: string; name: string }[] }) {
  return (
    <div>
      <h2 className="text-xs font-black uppercase tracking-[.18em] text-white/45">{title}</h2>
      <ul className="mt-4 space-y-2.5 text-sm">
        {links.map((l) => (
          <li key={l.href + l.name}>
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
    <footer className="bg-[var(--navy)] text-white">
      <div className="mx-auto max-w-[1240px] px-5 py-14 md:px-8 md:py-16">
        <div className="grid gap-10 md:grid-cols-[1.2fr_1fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" aria-label="Ceruv home" className="flex items-center">
              <Image
                src="/ceruv-logo.png"
                alt="Ceruv"
                width={2129}
                height={739}
                className="h-9 w-auto brightness-0 invert"
              />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-white/60">
              Pay, made clearer. Take-home pay calculators built on versioned 2026 tax rules with named official sources.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-2 text-[11px] font-bold uppercase tracking-[.14em] text-white/65">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--green)]" />
              2026 rules · Verified against official sources
            </p>
          </div>
          <LinkColumn title="Calculators" links={CALCULATORS} />
          <LinkColumn title="Resources" links={RESOURCES} />
          <LinkColumn title="Company" links={COMPANY} />
          <LinkColumn title="Legal" links={LEGAL} />
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/calculators" className="font-semibold text-white/80 hover:text-white">All calculators</Link>
            <Link href="/methodology" className="font-semibold text-white/80 hover:text-white">Methodology &amp; sources</Link>
            <Link href="/guides" className="font-semibold text-white/80 hover:text-white">Guides</Link>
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
