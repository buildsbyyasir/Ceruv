import type { MetadataRoute } from "next";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const BASE_URL = "https://ceruv.com";

type SitemapEntry = MetadataRoute.Sitemap[number];
type ChangeFrequency = NonNullable<SitemapEntry["changeFrequency"]>;

/**
 * Discover every public route by scanning src/app for page.tsx files.
 * API routes (src/app/api/**) are excluded — they are not public pages.
 * Dynamic segments ([param]) are skipped: there are none today, and a
 * parameterised segment has no single canonical URL to list.
 */
function discoverPages(appDir: string): { route: string; file: string }[] {
  const found: { route: string; file: string }[] = [];

  function walk(dir: string, routeSegments: string[]) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (entry.isDirectory()) {
        // Skip API routes and route groups / private folders.
        if (entry.name === "api" || entry.name.startsWith("(") || entry.name.startsWith("_")) continue;
        if (entry.name.includes("[")) continue;
        walk(path.join(dir, entry.name), [...routeSegments, entry.name]);
      } else if (entry.isFile() && entry.name === "page.tsx") {
        const route = routeSegments.length === 0 ? "" : `/${routeSegments.join("/")}`;
        found.push({ route, file: path.join(dir, entry.name) });
      }
    }
  }

  walk(appDir, []);
  return found.sort((a, b) => a.route.localeCompare(b.route));
}

/**
 * Real per-page lastmod: the last commit that touched the page file.
 * Returns undefined when git is unavailable or the file has no history —
 * the entry is then emitted without lastmod. Never falls back to the
 * build timestamp, which would fake a change on every deploy.
 */
function lastModifiedFor(filePath: string): Date | undefined {
  try {
    const relative = path.relative(process.cwd(), filePath);
    const output = execFileSync("git", ["log", "-1", "--format=%cI", "--", relative], {
      cwd: process.cwd(),
      encoding: "utf8",
      timeout: 10_000,
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (!output) return undefined;
    const date = new Date(output);
    return Number.isNaN(date.getTime()) ? undefined : date;
  } catch {
    return undefined;
  }
}

function priorityFor(route: string): { priority: number; changeFrequency: ChangeFrequency } {
  if (route === "") return { priority: 1, changeFrequency: "weekly" };
  if (route === "/calculators" || route === "/tax-rates") {
    return { priority: 0.9, changeFrequency: "weekly" };
  }
  if (route.startsWith("/calculators/")) return { priority: 0.9, changeFrequency: "monthly" };
  if (route === "/guides" || route.startsWith("/guides/")) {
    return { priority: 0.7, changeFrequency: "monthly" };
  }
  if (route === "/methodology") return { priority: 0.6, changeFrequency: "monthly" };
  if (route.startsWith("/legal/")) return { priority: 0.3, changeFrequency: "yearly" };
  // Fallback for any future top-level page not in the groups above.
  return { priority: 0.8, changeFrequency: "monthly" };
}

export default function sitemap(): MetadataRoute.Sitemap {
  const appDir = path.join(process.cwd(), "src", "app");
  return discoverPages(appDir).map(({ route, file }) => {
    const { priority, changeFrequency } = priorityFor(route);
    const entry: SitemapEntry = {
      url: `${BASE_URL}${route}`,
      changeFrequency,
      priority,
    };
    const lastModified = lastModifiedFor(file);
    if (lastModified) entry.lastModified = lastModified;
    return entry;
  });
}
