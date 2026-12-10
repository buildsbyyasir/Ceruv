/**
 * Country detection and scoping for Ceruv.
 *
 * A visitor only ever sees their own country's experience: the hero
 * calculator, the directory, the navigation and the footer are all scoped
 * to one country. Detection order:
 *   1. `ceruv-country` cookie (set when the visitor picks a country manually)
 *   2. `?country=XX` query param (handled by middleware: sets the cookie)
 *   3. `x-vercel-ip-country` header (Vercel geo, from the visitor's IP)
 *   4. US fallback
 *
 * Unknown or missing codes fall back to US. Nothing here touches tax
 * rules — this file only decides which country's (already built) pages
 * and calculators the visitor is shown.
 */

export type CountryCode =
  | "US" | "CA" | "GB" | "IE" | "AU" | "SG" | "DE" | "FR"
  | "NL" | "IT" | "ES" | "IN" | "JP" | "BR" | "MX";

export const COOKIE_NAME = "ceruv-country";
export const DEFAULT_COUNTRY: CountryCode = "US";

export type HeroSegment = { t: string; a?: boolean };

export type CountryInfo = {
  code: CountryCode;
  /** Full display name, e.g. "United Kingdom". */
  name: string;
  /** Main calculator page. */
  href: string;
  /** Name of the main calculator, e.g. "UK take-home pay calculator". */
  calculatorName: string;
  /** Hero headline segments; `a: true` marks the accent word. */
  heroSegments: HeroSegment[];
  /** Hero supporting copy. */
  heroSub: string;
  /** Eyebrow above the embedded calculator, e.g. "Try it now · UK take-home pay calculator". */
  tryItLabel: string;
  /** CTA label in the hero. */
  ctaLabel: string;
  /** hreflang locale for this country's page (content is in English). */
  locale: string;
};

export const COUNTRIES: Record<CountryCode, CountryInfo> = {
  US: {
    code: "US",
    name: "United States",
    href: "/calculators/paycheck",
    calculatorName: "Paycheck calculator",
    heroSegments: [{ t: "Know what your " }, { t: "work", a: true }, { t: " is worth." }],
    heroSub:
      "Work out your take-home pay — for real. Enter your salary and see federal withholding, Social Security and Medicare broken down line by line, from rules verified against the IRS.",
    tryItLabel: "Try it now · Paycheck calculator",
    ctaLabel: "Calculate your paycheck ↗",
    locale: "en-US",
  },
  CA: {
    code: "CA",
    name: "Canada",
    href: "/calculators/canada-paycheck",
    calculatorName: "Canada paycheck calculator",
    heroSegments: [{ t: "Your Canadian " }, { t: "paycheque", a: true }, { t: ", worked out." }],
    heroSub:
      "Work out your take-home pay — for real. Enter your salary and see federal tax, Ontario tax, CPP and EI broken down line by line, from rules verified against the CRA.",
    tryItLabel: "Try it now · Canada paycheck calculator",
    ctaLabel: "Calculate your paycheque ↗",
    locale: "en-CA",
  },
  GB: {
    code: "GB",
    name: "United Kingdom",
    href: "/calculators/uk-take-home-pay",
    calculatorName: "UK take-home pay calculator",
    heroSegments: [{ t: "Your UK " }, { t: "take-home pay", a: true }, { t: ", worked out." }],
    heroSub:
      "Work out your take-home pay — for real. Enter your salary and see PAYE Income Tax, National Insurance and student loan broken down line by line, from rules verified against HMRC and GOV.UK.",
    tryItLabel: "Try it now · UK take-home pay calculator",
    ctaLabel: "Calculate your take-home pay ↗",
    locale: "en-GB",
  },
  IE: {
    code: "IE",
    name: "Ireland",
    href: "/calculators/ireland-take-home-pay",
    calculatorName: "Ireland take-home pay calculator",
    heroSegments: [{ t: "Your Irish " }, { t: "take-home pay", a: true }, { t: ", worked out." }],
    heroSub:
      "Work out your take-home pay — for real. Enter your salary and see Income Tax (PAYE), USC and PRSI broken down line by line, from rules verified against Revenue.",
    tryItLabel: "Try it now · Ireland take-home pay calculator",
    ctaLabel: "Calculate your take-home pay ↗",
    locale: "en-IE",
  },
  AU: {
    code: "AU",
    name: "Australia",
    href: "/calculators/australia-take-home-pay",
    calculatorName: "Australia take-home pay calculator",
    heroSegments: [{ t: "Your Australian " }, { t: "take-home pay", a: true }, { t: ", worked out." }],
    heroSub:
      "Work out your take-home pay — for real. Enter your salary and see ATO income tax, the Medicare levy and HELP/HECS repayment broken down line by line, from rules verified against the ATO.",
    tryItLabel: "Try it now · Australia take-home pay calculator",
    ctaLabel: "Calculate your take-home pay ↗",
    locale: "en-AU",
  },
  SG: {
    code: "SG",
    name: "Singapore",
    href: "/calculators/singapore-take-home-pay",
    calculatorName: "Singapore take-home pay calculator",
    heroSegments: [{ t: "Your Singapore " }, { t: "take-home pay", a: true }, { t: ", worked out." }],
    heroSub:
      "Work out your take-home pay — for real. Enter your salary and see IRAS income tax and CPF broken down line by line, from rules verified against IRAS.",
    tryItLabel: "Try it now · Singapore take-home pay calculator",
    ctaLabel: "Calculate your take-home pay ↗",
    locale: "en-SG",
  },
  DE: {
    code: "DE",
    name: "Germany",
    href: "/calculators/germany-take-home-pay",
    calculatorName: "Germany take-home pay calculator",
    heroSegments: [{ t: "Your German " }, { t: "Nettogehalt", a: true }, { t: ", worked out." }],
    heroSub:
      "Work out your take-home pay — for real. Enter your salary and see Lohnsteuer, Solidaritätszuschlag and social insurance broken down line by line, from the official German tax rules.",
    tryItLabel: "Try it now · Germany take-home pay calculator",
    ctaLabel: "Calculate your take-home pay ↗",
    locale: "en-DE",
  },
  FR: {
    code: "FR",
    name: "France",
    href: "/calculators/france-take-home-pay",
    calculatorName: "France take-home pay calculator",
    heroSegments: [{ t: "Your French " }, { t: "salaire net", a: true }, { t: ", worked out." }],
    heroSub:
      "Work out your take-home pay — for real. Enter your salary and see the barème 2026, employee contributions and prélèvement à la source broken down line by line, from the official French tax rules.",
    tryItLabel: "Try it now · France take-home pay calculator",
    ctaLabel: "Calculate your take-home pay ↗",
    locale: "en-FR",
  },
  NL: {
    code: "NL",
    name: "Netherlands",
    href: "/calculators/netherlands-take-home-pay",
    calculatorName: "Netherlands take-home pay calculator",
    heroSegments: [{ t: "Your Dutch " }, { t: "netto salaris", a: true }, { t: ", worked out." }],
    heroSub:
      "Work out your take-home pay — for real. Enter your salary and see Box 1 tax and heffingskortingen broken down line by line, from the official Dutch tax rules.",
    tryItLabel: "Try it now · Netherlands take-home pay calculator",
    ctaLabel: "Calculate your take-home pay ↗",
    locale: "en-NL",
  },
  IT: {
    code: "IT",
    name: "Italy",
    href: "/calculators/italy-take-home-pay",
    calculatorName: "Italy take-home pay calculator",
    heroSegments: [{ t: "Your Italian " }, { t: "stipendio netto", a: true }, { t: ", worked out." }],
    heroSub:
      "Work out your take-home pay — for real. Enter your salary and see IRPEF, detrazioni and INPS broken down line by line, from the official Italian tax rules.",
    tryItLabel: "Try it now · Italy take-home pay calculator",
    ctaLabel: "Calculate your take-home pay ↗",
    locale: "en-IT",
  },
  ES: {
    code: "ES",
    name: "Spain",
    href: "/calculators/spain-take-home-pay",
    calculatorName: "Spain take-home pay calculator",
    heroSegments: [{ t: "Your Spanish " }, { t: "salario neto", a: true }, { t: ", worked out." }],
    heroSub:
      "Work out your take-home pay — for real. Enter your salary and see IRPF and employee social security broken down line by line, from the official Spanish tax rules.",
    tryItLabel: "Try it now · Spain take-home pay calculator",
    ctaLabel: "Calculate your take-home pay ↗",
    locale: "en-ES",
  },
  IN: {
    code: "IN",
    name: "India",
    href: "/calculators/india-take-home-pay",
    calculatorName: "India take-home pay calculator",
    heroSegments: [{ t: "Your Indian " }, { t: "in-hand salary", a: true }, { t: ", worked out." }],
    heroSub:
      "Work out your take-home pay — for real. Enter your salary and see the new and old regimes side by side, with the §87A rebate, EPF and ESI, from rules verified against the Income Tax Department.",
    tryItLabel: "Try it now · India take-home pay calculator",
    ctaLabel: "Calculate your in-hand salary ↗",
    locale: "en-IN",
  },
  JP: {
    code: "JP",
    name: "Japan",
    href: "/calculators/japan-take-home-pay",
    calculatorName: "Japan take-home pay calculator",
    heroSegments: [{ t: "Your Japanese " }, { t: "tedori", a: true }, { t: ", worked out." }],
    heroSub:
      "Work out your take-home pay — for real. Enter your salary and see national income tax, resident tax and social insurance broken down line by line, from rules verified against the NTA.",
    tryItLabel: "Try it now · Japan take-home pay calculator",
    ctaLabel: "Calculate your take-home pay ↗",
    locale: "en-JP",
  },
  BR: {
    code: "BR",
    name: "Brazil",
    href: "/calculators/brazil-take-home-pay",
    calculatorName: "Brazil take-home pay calculator",
    heroSegments: [{ t: "Your Brazilian " }, { t: "salário líquido", a: true }, { t: ", worked out." }],
    heroSub:
      "Work out your take-home pay — for real. Enter your salary and see INSS, IRRF and the 13th salary broken down line by line, from rules verified against Receita Federal.",
    tryItLabel: "Try it now · Brazil take-home pay calculator",
    ctaLabel: "Calculate your take-home pay ↗",
    locale: "en-BR",
  },
  MX: {
    code: "MX",
    name: "Mexico",
    href: "/calculators/mexico-take-home-pay",
    calculatorName: "Mexico take-home pay calculator",
    heroSegments: [{ t: "Your Mexican " }, { t: "sueldo neto", a: true }, { t: ", worked out." }],
    heroSub:
      "Work out your take-home pay — for real. Enter your salary and see ISR, subsidio para el empleo, IMSS and aguinaldo broken down line by line, from rules verified against the SAT.",
    tryItLabel: "Try it now · Mexico take-home pay calculator",
    ctaLabel: "Calculate your take-home pay ↗",
    locale: "en-MX",
  },
};

export const COUNTRY_LIST: CountryInfo[] = Object.values(COUNTRIES);

/** Strict parse: returns null for anything that is not a supported code. */
export function parseCountryCode(value: string | null | undefined): CountryCode | null {
  if (!value) return null;
  const code = value.trim().toUpperCase();
  return code in COUNTRIES ? (code as CountryCode) : null;
}

/** Lenient parse: unknown or missing codes fall back to US. */
export function normalizeCountryCode(value: string | null | undefined): CountryCode {
  return parseCountryCode(value) ?? DEFAULT_COUNTRY;
}

/**
 * Resolve the visitor's country in priority order:
 * cookie (manual choice) → query param → IP header.
 * Returns null when nothing resolves to a supported country — the
 * caller must NOT silently fall back to US in that case; the UI shows
 * the selector with US as an explicit, labelled default instead.
 * Used by middleware; server components read the `x-ceruv-country`
 * request header the middleware sets instead.
 */
export function resolveCountryCode(input: {
  cookie?: string | null;
  query?: string | null;
  header?: string | null;
}): CountryCode | null {
  return parseCountryCode(input.cookie) ?? parseCountryCode(input.query) ?? parseCountryCode(input.header) ?? null;
}

/**
 * Canonical + hreflang for a country calculator page. The page is the
 * English version for that region (locale `en-XX`); `x-default` points
 * at the homepage. Every country page stays directly crawlable.
 */
export function countryPageAlternates(code: CountryCode) {
  const info = COUNTRIES[code];
  return {
    canonical: info.href,
    languages: {
      [info.locale]: `https://ceruv.com${info.href}`,
      "x-default": "https://ceruv.com/",
    },
  };
}

/**
 * Server-component helper: reads the country the middleware resolved
 * (request header), falling back to the cookie and then the Vercel
 * IP-country header. Must be awaited (Next.js 15 headers/cookies).
 */
/**
 * NOTE: this file must stay free of next/headers — middleware imports it.
 * Server-component helpers live in ./geo-server.ts.
 */
