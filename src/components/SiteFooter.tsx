import Link from "next/link";
import type { CountryCode, CountryInfo } from "@/lib/geo";
import { getScopedGroups } from "@/components/CalculatorDirectory";

/**
 * Footer shows only the visitor's own country's calculators — never
 * another country's. Everything else is generic site navigation.
 */
export function SiteFooter({ country, isFallback = false }: { country: CountryInfo; isFallback?: boolean }) {
  const groups = getScopedGroups(country.code as CountryCode);
  const links = groups.flatMap((g) => g.entries);
  return (
    <footer className="border-t border-[var(--line)] bg-white text-[var(--ink)]">
      <div className="mx-auto max-w-[1240px] px-5 py-14 md:px-8 md:py-16">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Link href="/" aria-label="Ceruv home" className="text-[25px] font-black leading-none tracking-[-1.8px]">
              ceruv<span className="text-[var(--clay)]">.</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-[var(--muted)]">
              Pay, made clearer. Take-home pay calculators built on versioned 2026 tax rules with named official
              sources.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white px-3 py-2 text-[11px] font-bold uppercase tracking-[.14em] text-[var(--muted)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--green)]" />
              2026 rules · Verified against official sources
            </p>
          </div>
          <div>
            <h2 className="text-xs font-black uppercase tracking-[.18em] text-[var(--muted)]">Your calculators</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="font-medium text-[var(--ink-soft)] transition-colors hover:text-[var(--ink)]">
                    {l.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-xs font-black uppercase tracking-[.18em] text-[var(--muted)]">Explore</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/calculators" className="font-medium text-[var(--ink-soft)] transition-colors hover:text-[var(--ink)]">
                  All calculators
                </Link>
              </li>
              <li>
                <Link href="/methodology" className="font-medium text-[var(--ink-soft)] transition-colors hover:text-[var(--ink)]">
                  Methodology &amp; sources
                </Link>
              </li>
              <li>
                <Link href="/" className="font-medium text-[var(--ink-soft)] transition-colors hover:text-[var(--ink)]">
                  Home
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-[var(--line)] pt-6 text-sm md:flex-row md:items-center md:justify-between">
          <p className="text-xs text-[var(--muted)]">Estimates only — not tax or legal advice.</p>
          <p className="text-xs text-[var(--muted)]">
            {isFallback
              ? "We couldn't detect your country, so we're showing United States as the default — change it any time from the menu above."
              : `Showing calculators for ${country.name} — change it any time from the menu above.`}
          </p>
        </div>
        <div className="mt-6 flex flex-col gap-2 text-xs text-[var(--muted)] md:flex-row md:items-center md:justify-between">
          <span>© {new Date().getFullYear()} Ceruv. Built for clearer pay decisions.</span>
          <span>Free to use · No sign-up · Your numbers stay in your browser</span>
        </div>
      </div>
    </footer>
  );
}
