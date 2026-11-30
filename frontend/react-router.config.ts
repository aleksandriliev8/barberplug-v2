import { writeFile } from "node:fs/promises";
import { join } from "node:path";

import type { Config } from "@react-router/dev/config";

import { localizedPaths, robotsTxt, sitemapXml } from "./app/seo/pages.ts";
import { resolveSiteUrl } from "./site-url.ts";

// ADR-0004: no runtime server. Public pages are prerendered per Locale into
// static HTML (served from S3 + CloudFront); anything else falls back to the SPA shell.
// `/` is deliberately NOT prerendered: its page is the redirect to `/bg`, and the
// SPA fallback is written to `index.html` only when `/` is left out. If `/` were
// prerendered, a host serving `index.html` for unknown paths would serve the
// redirect page there too, and `/bg` without a trailing slash would loop forever.
export default {
  ssr: false,
  prerender: localizedPaths(),
  // sitemap.xml and robots.txt come from the same page list, so they never drift apart.
  async buildEnd({ reactRouterConfig }) {
    const siteUrl = resolveSiteUrl();
    const client = join(reactRouterConfig.buildDirectory, "client");
    await writeFile(join(client, "sitemap.xml"), sitemapXml(siteUrl));
    await writeFile(join(client, "robots.txt"), robotsTxt(siteUrl));
  },
} satisfies Config;
