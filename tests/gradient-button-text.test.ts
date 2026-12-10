import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/**
 * Regression test for the dark-text-on-gradient bug (found in the live
 * preview check, 10 Dec 2026):
 * "See More — All Calculators ↓" rendered WHITE text on its indigo
 * gradient, but the hero CTA "Calculate My Pay Now →" and the Compare CTA
 * "Compare Your Offers Now →" rendered DARK text on the same gradient.
 *
 * ROOT CAUSE: both CTAs already had `text-white` in source. The bug was
 * in the cascade, not the markup. Tailwind v4 emits utilities inside
 * `@layer utilities`; the old unlayered `a { color: inherit; }` in
 * globals.css therefore beat `.text-white` (unlayered author styles beat
 * layered styles regardless of specificity). Both broken CTAs are `<a>`
 * elements (hero: Next Link; Compare: plain `<a>`); "See More" is a
 * `<button>`, which the `a` rule never touched — exactly the observed
 * split. The previous guard test only checked that the source class
 * strings contained `text-white`, so it could not catch this.
 *
 * This test therefore asserts on the RENDERED result, not on class
 * strings: it resolves the winning `color` declaration for the two
 * buttons from the actual production CSS, honouring cascade layers.
 * The mechanism is pinned in globals.css itself (the `a` rule must sit
 * inside `@layer base`), and — when a production build exists — the
 * winning colour is resolved from the real built CSS + the real
 * prerendered homepage HTML.
 */

const REPO = process.cwd();
const GLOBALS_CSS = join(REPO, "src/app/globals.css");
const PAGE_TSX = join(REPO, "src/app/page.tsx");

function builtCssPath(): string | null {
  const dir = join(REPO, ".next/static/css");
  if (!existsSync(dir)) return null;
  const files = readdirSync(dir).filter((f) => f.endsWith(".css"));
  return files.length ? join(dir, files[0]) : null;
}

function prerenderedPagePath(): string | null {
  // Next prerenders the homepage to .next/server/app/page.html (static route).
  const candidates = [
    join(REPO, ".next/server/app/page.html"),
    join(REPO, ".next/server/app/index.html"),
  ];
  return candidates.find((p) => existsSync(p)) ?? null;
}

/** Split minified CSS into { layered: Map<layerName, rules>, unlayered: rules }. */
type Rule = { selector: string; declarations: string; order: number };

function splitLayers(css: string): { layered: Map<string, Rule[]>; unlayered: Rule[] } {
  // Comments can mention "@layer" and contain braces — strip them first
  // or the layer boundaries below are misread.
  css = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const layered = new Map<string, Rule[]>();
  const unlayered: Rule[] = [];
  let order = 0;
  let i = 0;

  const parseRules = (chunk: string, sink: Rule[]) => {
    // Match `selector { declarations }` pairs without nested braces.
    const re = /([^{}]+)\{([^{}]*)\}/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(chunk)) !== null) {
      const selector = m[1].trim();
      // Skip at-rules that are not style rules (e.g. @media handled below is rare in output).
      if (selector.startsWith("@")) continue;
      sink.push({ selector, declarations: m[2], order: order++ });
    }
  };

  while (i < css.length) {
    const layerAt = css.indexOf("@layer", i);
    if (layerAt === -1) {
      parseRules(css.slice(i), unlayered);
      break;
    }
    if (layerAt > i) parseRules(css.slice(i, layerAt), unlayered);
    const nameMatch = /^@layer\s+([a-zA-Z-]+)\s*\{/.exec(css.slice(layerAt));
    if (!nameMatch) {
      // `@layer a, b, c;` declaration line — no block, skip it.
      const semi = css.indexOf(";", layerAt);
      i = semi === -1 ? css.length : semi + 1;
      continue;
    }
    const name = nameMatch[1];
    let depth = 0;
    let j = layerAt + nameMatch[0].length - 1; // at the opening brace
    for (; j < css.length; j++) {
      if (css[j] === "{") depth++;
      else if (css[j] === "}") {
        depth--;
        if (depth === 0) break;
      }
    }
    const inner = css.slice(layerAt + nameMatch[0].length, j);
    if (!layered.has(name)) layered.set(name, []);
    parseRules(inner, layered.get(name)!);
    i = j + 1;
  }
  return { layered, unlayered };
}

/** Specificity of a simple selector: [ids, classes/attrs, elements]. */
function specificity(selector: string): [number, number, number] {
  const ids = (selector.match(/#[\w-]+/g) ?? []).length;
  const classes = (selector.match(/\.[\w-]+/g) ?? []).length;
  const attrs = (selector.match(/\[[^\]]+\]/g) ?? []).length;
  const pseudos = (selector.match(/:[\w-]+/g) ?? []).length;
  const elements = (selector.replace(/[#.:][\w-]+/g, "").match(/[a-zA-Z][\w-]*/g) ?? []).length;
  return [ids, classes + attrs + pseudos, elements];
}

/** Does this (simple, single-compound) selector match an element of `tag` with the given classes? */
function selectorMatchesElement(selector: string, tag: string, classes: Set<string>): boolean {
  const parts = selector.split(",").map((s) => s.trim());
  return parts.some((sel) => {
    // Only handle single-compound selectors (no combinators); anything
    // fancier is treated as non-matching for this element.
    if (/[\s>+~]/.test(sel)) return false;
    // Unescape Tailwind's escaped class names (e.g. `.text-white\/80`
    // is the single class `text-white/80`, NOT the class `text-white`).
    const unescaped = sel.replace(/\\(.)/g, "$1");
    const selTag = /^([a-zA-Z][\w-]*)/.exec(unescaped)?.[1];
    if (selTag && selTag.toLowerCase() !== tag) return false;
    // Class token = everything after `.` up to a delimiter (`.`, `:`,
    // `#`, `[`, whitespace). `/` is part of the class name (opacity
    // modifiers like `text-white/80`), so it must NOT split the token.
    const selClasses = [...unescaped.matchAll(/\.([^\s.,:#\[]+)/g)].map((m) => m[1]);
    // A bare tag or `*` matches; a class selector must be present on the element.
    if (unescaped === "*" || unescaped.toLowerCase() === tag) return true;
    return selClasses.length > 0 && selClasses.every((c) => classes.has(c));
  });
}

/**
 * Resolve the winning `color` for an element of `tag` carrying `classes`,
 * honouring cascade layers: unlayered rules beat layered ones; inside one
 * layer status, specificity then source order decide.
 */
function resolveElementColor(
  css: string,
  tag: string,
  classes: Set<string>,
): { value: string; fromUnlayered: boolean } | null {
  const { layered, unlayered } = splitLayers(css);
  const candidates: { value: string; layered: boolean; spec: [number, number, number]; order: number }[] = [];

  const collect = (rules: Rule[], isLayered: boolean) => {
    for (const rule of rules) {
      const m = /(?:^|;)\s*color\s*:\s*([^;!]+?)(\s*!important)?\s*(?:;|$)/.exec(rule.declarations);
      if (!m) continue;
      if (!selectorMatchesElement(rule.selector, tag, classes)) continue;
      candidates.push({
        value: m[1].trim(),
        layered: isLayered,
        spec: specificity(rule.selector),
        order: rule.order,
      });
    }
  };
  for (const rules of layered.values()) collect(rules, true);
  collect(unlayered, false);
  if (!candidates.length) return null;

  const cmp = (a: (typeof candidates)[number], b: (typeof candidates)[number]) => {
    // Unlayered (layered=false) wins over layered.
    if (a.layered !== b.layered) return a.layered ? -1 : 1;
    for (let k = 0; k < 3; k++) if (a.spec[k] !== b.spec[k]) return a.spec[k] - b.spec[k];
    return a.order - b.order;
  };
  candidates.sort(cmp);
  const winner = candidates[candidates.length - 1];
  return { value: winner.value, fromUnlayered: !winner.layered };
}

/** Resolve a `var(--x)` colour reference against the CSS custom properties. */
function resolveVar(css: string, value: string): string {
  const m = /^var\(\s*(--[\w-]+)\s*(?:,\s*(.+))?\)$/.exec(value);
  if (!m) return value;
  const def = new RegExp(`${m[1].replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*:\\s*([^;}]+)`).exec(css);
  if (def) return def[1].trim();
  return m[2]?.trim() ?? value;
}

const WHITE_VALUES = new Set(["#fff", "#ffffff", "white", "rgb(255,255,255)", "rgb(255, 255, 255)"]);

function extractElementClassLists(html: string, tag: string, linkText: string): string[] {
  // Find <tag ...>linkText</tag> in prerendered HTML and return its class lists.
  const lists: string[] = [];
  const re = new RegExp(`<${tag}\\b([^>]*)>([\\s\\S]*?)</${tag}>`, "g");
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    const text = m[2].replace(/<[^>]+>/g, "").replace(/&gt;|→|↓|↑/g, "").trim();
    if (text.includes(linkText)) {
      const cls = /class="([^"]*)"/.exec(m[1])?.[1] ?? "";
      lists.push(cls);
    }
  }
  return lists;
}

describe("gradient CTA text colour — rendered result, not class strings", () => {
  it("globals.css has no unlayered rule that sets colour on <a>", () => {
    const css = readFileSync(GLOBALS_CSS, "utf8");
    const { unlayered } = splitLayers(css);
    const offenders = unlayered.filter(
      (r) => /color\s*:/.test(r.declarations) && /(^|,)\s*a(\s|,|:|\.|$)/.test(r.selector),
    );
    expect(offenders.map((r) => r.selector)).toEqual([]);
  });

  it("the `a { color: inherit }` rule lives inside @layer base", () => {
    const css = readFileSync(GLOBALS_CSS, "utf8");
    const { layered } = splitLayers(css);
    const baseRules = layered.get("base") ?? [];
    expect(
      baseRules.some((r) => r.selector === "a" && /color\s*:\s*inherit/.test(r.declarations)),
    ).toBe(true);
  });

  it("hero and Compare CTAs carry the gradient + text-white classes in source", () => {
    const src = readFileSync(PAGE_TSX, "utf8");
    for (const label of ["Calculate My Pay Now", "Compare Your Offers Now"]) {
      const idx = src.indexOf(label);
      expect(idx).toBeGreaterThan(-1);
      const classAttr = src.slice(Math.max(0, idx - 1200), idx);
      const classMatch = [...classAttr.matchAll(/className="([^"]*)"/g)].pop();
      expect(classMatch, `${label}: no className found before the label`).toBeTruthy();
      const classes = classMatch![1];
      expect(classes).toContain("bg-gradient-to-r");
      expect(classes).toContain("text-white");
    }
  });
});

describe.skipIf(!builtCssPath())("gradient CTA text colour — production build CSS", () => {
  it("the winning colour for both gradient <a> CTAs resolves to white", () => {
    const cssPath = builtCssPath()!;
    const css = readFileSync(cssPath, "utf8");
    const htmlPath = prerenderedPagePath();
    expect(htmlPath, "expected a prerendered homepage HTML in .next/server/app").toBeTruthy();
    const html = readFileSync(htmlPath!, "utf8");

    for (const label of ["Calculate My Pay Now", "Compare Your Offers Now"]) {
      const classLists = extractElementClassLists(html, "a", label);
      expect(classLists.length, `${label}: anchor not found in prerendered HTML`).toBeGreaterThan(0);
      for (const cls of classLists) {
        const classes = new Set(cls.split(/\s+/).filter(Boolean));
        expect(classes.has("text-white")).toBe(true);
        const resolved = resolveElementColor(css, "a", classes);
        expect(resolved, `${label}: no colour rule applies to the anchor`).not.toBeNull();
        expect(resolved!.fromUnlayered, `${label}: winning colour comes from an unlayered rule`).toBe(false);
        const value = resolveVar(css, resolved!.value).toLowerCase();
        expect(
          WHITE_VALUES.has(value),
          `${label}: winning colour is "${resolved!.value}" (resolved: ${value}), expected white`,
        ).toBe(true);
      }
    }
  });

  it("the 'See More' <button> also resolves to white (control — it was already correct)", () => {
    const css = readFileSync(builtCssPath()!, "utf8");
    const htmlPath = prerenderedPagePath();
    expect(htmlPath, "expected a prerendered homepage HTML in .next/server/app").toBeTruthy();
    const html = readFileSync(htmlPath!, "utf8");
    const classLists = extractElementClassLists(html, "button", "See More");
    expect(classLists.length, "'See More' button not found in prerendered HTML").toBeGreaterThan(0);
    for (const cls of classLists) {
      const classes = new Set(cls.split(/\s+/).filter(Boolean));
      expect(classes.has("text-white")).toBe(true);
      // A <button> is not matched by the `a` rule at all; the utility alone applies.
      const resolved = resolveElementColor(css, "button", classes);
      expect(resolved).not.toBeNull();
      expect(resolved!.fromUnlayered).toBe(false);
      const value = resolveVar(css, resolved!.value).toLowerCase();
      expect(WHITE_VALUES.has(value)).toBe(true);
    }
  });
});
