/**
 * Server-component country helpers. Imports next/headers, so this file
 * must NEVER be imported by middleware — middleware uses ./geo.ts only.
 */
import { cookies, headers } from "next/headers";
import {
  COUNTRIES,
  COOKIE_NAME,
  parseCountryCode,
  type CountryCode,
  type CountryInfo,
} from "./geo";

export type ResolvedCountry = {
  info: CountryInfo;
  /**
   * True when the visitor's country could not be detected and no manual
   * choice exists — the US experience is shown only as an explicit,
   * labelled default, never as a silent assumption.
   */
  isFallback: boolean;
};

/**
 * Reads the country the middleware resolved (request header
 * `x-ceruv-country`), falling back to the cookie and then the Vercel
 * IP-country header. Must be awaited (Next.js 15 headers/cookies).
 */
export async function getCountry(): Promise<ResolvedCountry> {
  const h = await headers();
  const scoped = h.get("x-ceruv-country");
  if (scoped && scoped !== "UNKNOWN") {
    const parsed = parseCountryCode(scoped);
    if (parsed) return { info: COUNTRIES[parsed], isFallback: false };
  }
  const c = await cookies();
  const cookieCode = parseCountryCode(c.get(COOKIE_NAME)?.value);
  if (cookieCode) return { info: COUNTRIES[cookieCode], isFallback: false };
  const headerCode = parseCountryCode(h.get("x-vercel-ip-country"));
  if (headerCode) return { info: COUNTRIES[headerCode], isFallback: false };
  return { info: COUNTRIES.US, isFallback: true };
}

export async function getCountryCode(): Promise<CountryCode> {
  return (await getCountry()).info.code;
}
