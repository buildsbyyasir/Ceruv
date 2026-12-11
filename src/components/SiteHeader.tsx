"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { CalculatorSearch } from "./CalculatorSearch";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/calculators", label: "Calculators" },
  { href: "/calculators/compare", label: "Compare Offers" },
  { href: "/tax-rates", label: "Tax Rates" },
  { href: "/guides", label: "Guides" },
  { href: "/#faq", label: "FAQ" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-white text-[var(--ink)]">
      <div className="mx-auto flex max-w-[1200px] items-center gap-4 px-5 py-3 md:px-8">
        <Link href="/" aria-label="Ceruv home" className="flex shrink-0 items-center">
          <Image src="/ceruv-logo.png" alt="Ceruv" width={2129} height={739} sizes="180px" className="h-8 w-auto" priority />
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-5 text-sm font-medium text-[var(--ink-soft)] lg:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="whitespace-nowrap transition-colors hover:text-[var(--brand-blue)]">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <CalculatorSearch id="site-search" className="hidden w-[210px] md:block" />
          <Link
            href="/calculators/paycheck"
            className="hidden whitespace-nowrap rounded-full border border-[#e5e7eb] bg-white px-4 py-2 text-[13px] font-semibold text-[#0f1524] shadow-sm transition-colors hover:border-[#4f46e5] hover:text-[#4f46e5] sm:inline-block"
          >
            100% Free • No Sign-Up Required
          </Link>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] text-[var(--ink)] lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <span aria-hidden="true" className="flex items-center justify-center">
              {open ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-5 w-5">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-5 w-5">
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </span>
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile navigation" className="border-t border-[var(--line)] bg-white px-5 pb-5 pt-3 lg:hidden">
          <CalculatorSearch id="site-search-mobile" className="mb-3" />
          <ul className="space-y-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-3 py-3 text-base font-medium text-[var(--ink)] hover:bg-[var(--mint)]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/calculators/paycheck"
                onClick={() => setOpen(false)}
                className="mt-2 block rounded-full bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] px-5 py-3 text-center text-sm font-bold text-white"
              >
                100% Free • No Sign-Up Required
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
