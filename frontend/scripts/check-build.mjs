// Checks the built site for what search engines need (Stage 7). Run after `npm run build`.
// Every page listed in sitemap.xml must exist as prerendered HTML with a canonical URL,
// hreflang links to both Locales plus x-default, and a share image.
import { readFile } from "node:fs/promises";
import { join } from "node:path";

const CLIENT = join(import.meta.dirname, "..", "build", "client");
const EXPECTED_PAGES = 12; // 6 pages x 2 Locales

const problems = [];
const read = (path) => readFile(join(CLIENT, path), "utf8");

const robots = await read("robots.txt");
if (!robots.includes("Disallow: /admin") || !robots.includes("/sitemap.xml")) {
  problems.push("robots.txt must keep /admin out and point to the sitemap");
}

const sitemap = await read("sitemap.xml");
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]));
if (urls.length !== EXPECTED_PAGES) {
  problems.push(`sitemap.xml lists ${urls.length} pages, expected ${EXPECTED_PAGES}`);
}

for (const url of urls) {
  const html = await read(join(url.pathname, "index.html"));
  const page = url.pathname;
  if (!html.includes(`<link rel="canonical" href="${url.href}"/>`)) problems.push(`${page}: canonical link missing`);
  for (const lang of ["bg", "en", "x-default"]) {
    if (!new RegExp(`rel="alternate" hreflang="${lang}"`, "i").test(html)) problems.push(`${page}: hreflang ${lang} missing`);
  }
  if (!html.includes('property="og:image"')) problems.push(`${page}: og:image missing`);
  const isHome = /^\/(bg|en)$/.test(page);
  if (isHome && !html.includes("application/ld+json")) problems.push(`${page}: shop details (JSON-LD) missing`);
}

if (problems.length > 0) {
  console.error(`Build check failed:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log(`Build check passed: ${urls.length} pages with canonical, hreflang and share tags.`);
