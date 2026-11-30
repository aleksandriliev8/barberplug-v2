import { describe, expect, it } from "vitest";

import { pageMeta } from "~/i18n/meta";

import { localizedPaths, robotsTxt, sitemapXml } from "./pages";

const SITE = "https://barberplug.test";

function find(tags: ReturnType<typeof pageMeta>, match: Record<string, string>) {
  return tags.filter((tag) => Object.entries(match).every(([key, value]) => (tag as Record<string, unknown>)[key] === value));
}

describe("pageMeta", () => {
  it("gives a Section page a city title, its own description, a canonical URL and hreflang links", () => {
    const tags = pageMeta("gallery", "en", SITE);

    expect(tags).toContainEqual({ title: "Gallery | BarberPlug Sofia" });
    const description = find(tags, { name: "description" })[0] as { content: string };
    expect(description.content.length).toBeGreaterThan(100);
    expect(find(tags, { rel: "canonical" })).toEqual([
      { tagName: "link", rel: "canonical", href: `${SITE}/en/gallery` },
    ]);
    expect(find(tags, { rel: "alternate" }).map((link) => [link.hrefLang, link.href])).toEqual([
      ["bg", `${SITE}/bg/gallery`],
      ["en", `${SITE}/en/gallery`],
      ["x-default", `${SITE}/bg/gallery`],
    ]);
  });

  it("uses Bulgarian wording and Open Graph locale under /bg", () => {
    const tags = pageMeta("home", "bg", SITE);

    expect(tags).toContainEqual({ title: "BarberPlug – бръснарница в София" });
    expect(tags).toContainEqual({ property: "og:locale", content: "bg_BG" });
    expect(tags).toContainEqual({ property: "og:image", content: `${SITE}/og-image.png` });
    expect(tags).toContainEqual({ property: "og:url", content: `${SITE}/bg` });
  });

  it("describes the shop as a HairSalon on Home only, without opening hours", () => {
    const home = pageMeta("home", "en", SITE).find((tag) => "script:ld+json" in tag) as
      | { "script:ld+json": Record<string, unknown> }
      | undefined;

    expect(home?.["script:ld+json"]).toMatchObject({
      "@type": "HairSalon",
      name: "BarberPlug",
      url: `${SITE}/en`,
      address: { addressLocality: "Sofia", addressCountry: "BG" },
    });
    expect(home?.["script:ld+json"]).not.toHaveProperty("openingHours");
    expect(pageMeta("help", "en", SITE).some((tag) => "script:ld+json" in tag)).toBe(false);
  });
});

describe("sitemap and robots.txt", () => {
  it("lists all 12 public pages, each with its language alternates", () => {
    const xml = sitemapXml(SITE);

    expect(localizedPaths()).toHaveLength(12);
    expect(xml.match(/<loc>/g)).toHaveLength(12);
    expect(xml).toContain(`<loc>${SITE}/en/location</loc>`);
    expect(xml).toContain(`<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/bg/location"/>`);
    expect(xml).not.toContain("/admin");
  });

  it("keeps the admin area out and points to the sitemap", () => {
    expect(robotsTxt(SITE)).toBe(`User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${SITE}/sitemap.xml\n`);
  });
});
