// IndexNow submission for Ceruv — run ONLY AFTER the key file is live on ceruv.com.
//
//   node scripts/indexnow-submit.mjs [--urls <file>] [--dry-run]
//
// Default source: https://ceruv.com/sitemap.xml (all <loc> URLs).
// --urls <file>: one URL per line, instead of the sitemap.
// --dry-run: print what would be submitted without POSTing anything.
//
// The key is read from public/<32-hex-key>.txt (the single file matching that
// pattern) or from INDEXNOW_KEY / --key. The key is NEVER printed to logs.
// Submits in batches of 1000 to BOTH endpoints:
//   https://api.indexnow.org/indexnow
//   https://www.bing.com/indexnow
// with { host: "ceruv.com", key, keyLocation: "https://ceruv.com/<key>.txt", urlList }.
// Do NOT run before merge + deploy: the key file must be reachable at
// https://ceruv.com/<key>.txt or the submission will fail / be meaningless.
// Requires Node 18+ (global fetch).

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SITE = "https://ceruv.com";
const SITEMAP_URL = `${SITE}/sitemap.xml`;
const HOST = "ceruv.com";
const ENDPOINTS = ["https://api.indexnow.org/indexnow", "https://www.bing.com/indexnow"];
const BATCH_SIZE = 1000;

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = join(rootDir, "public");

function fail(message) {
  console.error(`error: ${message}`);
  process.exit(1);
}

/** Find the IndexNow key: --key / INDEXNOW_KEY, else the single public/<32-hex>.txt file. */
function resolveKey(argv) {
  const keyFlag = argv.indexOf("--key");
  if (keyFlag !== -1 && argv[keyFlag + 1]) return argv[keyFlag + 1].trim();
  if (process.env.INDEXNOW_KEY) return process.env.INDEXNOW_KEY.trim();
  const candidates = readdirSync(publicDir).filter((f) => /^[0-9a-f]{32}\.txt$/.test(f));
  if (candidates.length === 1) {
    return readFileSync(join(publicDir, candidates[0]), "utf8").trim();
  }
  if (candidates.length === 0) fail("no IndexNow key file found in public/ (expected public/<32-hex>.txt)");
  fail(`multiple IndexNow key files found in public/ (${candidates.length}); pass --key explicitly`);
  return "";
}

function parseArgs(argv) {
  const args = { urlsFile: null, dryRun: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--urls" && argv[i + 1]) args.urlsFile = argv[++i];
    else if (argv[i] === "--dry-run") args.dryRun = true;
    else if (argv[i] === "--key") i++; // consumed by resolveKey
    else fail(`unknown argument: ${argv[i]}`);
  }
  return args;
}

async function urlsFromSitemap() {
  const res = await fetch(SITEMAP_URL);
  if (!res.ok) fail(`could not fetch sitemap ${SITEMAP_URL}: HTTP ${res.status}`);
  const xml = await res.text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  if (urls.length === 0) fail("no <loc> URLs found in sitemap");
  return urls;
}

function urlsFromFile(path) {
  const lines = readFileSync(path, "utf8")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l !== "" && !l.startsWith("#"));
  if (lines.length === 0) fail(`no URLs found in ${path}`);
  return lines;
}

function batches(list, size) {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

async function submit(endpoint, payload) {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  // Drain the body so the connection closes cleanly; never log it (it may echo the key).
  await res.text().catch(() => "");
  return res.status;
}

async function main() {
  const argv = process.argv.slice(2);
  const args = parseArgs(argv);
  const key = resolveKey(argv);
  if (!/^[0-9a-f]{32}$/.test(key)) fail("IndexNow key must be 32 lowercase hex characters");
  const keyLocation = `${SITE}/${key}.txt`;

  const urls = args.urlsFile ? urlsFromFile(args.urlsFile) : await urlsFromSitemap();
  const unique = [...new Set(urls)].filter((u) => u.startsWith(SITE));
  console.log(`IndexNow: ${unique.length} URL(s) from ${args.urlsFile ?? SITEMAP_URL}`);
  console.log(`IndexNow: key file resolved from public/ (32-hex key; value never logged)`);
  if (args.dryRun) {
    console.log("dry-run: nothing submitted");
    return;
  }

  for (const endpoint of ENDPOINTS) {
    let ok = true;
    for (const batch of batches(unique, BATCH_SIZE)) {
      const status = await submit(endpoint, { host: HOST, key, keyLocation, urlList: batch });
      console.log(`${endpoint}: batch of ${batch.length} URL(s) -> HTTP ${status}`);
      if (status !== 200 && status !== 202) ok = false;
    }
    console.log(`${endpoint}: ${ok ? "OK" : "FAILED (see status above; check the key file is live)"}`);
  }
}

main().catch((err) => fail(err.message ?? String(err)));
