import { LOCALES, type Locale } from "../i18n/locales";
import { SECTIONS, type SectionId } from "../i18n/sections";

/**
 * The public pages, one list for everything that must agree: what gets prerendered,
 * what the sitemap lists, and which hreflang links each page carries (ADR-0004, ADR-0005).
 */
export type PageId = "home" | SectionId;

export const PAGES: { id: PageId; path: string }[] = [
  { id: "home", path: "" },
  ...SECTIONS.map((section) => ({ id: section.id, path: `/${section.path}` })),
];

/** "/bg", "/bg/gallery", ... for every Locale. */
export function localizedPaths(): string[] {
  return LOCALES.flatMap((locale) => PAGES.map((page) => `/${locale}${page.path}`));
}

export function pagePath(id: PageId, locale: Locale): string {
  const page = PAGES.find((candidate) => candidate.id === id);
  return `/${locale}${page?.path ?? ""}`;
}

/** Every Locale of a page plus x-default (the default Locale, where `/` redirects). */
export function alternates(id: PageId, siteUrl: string): { hreflang: string; href: string }[] {
  return [
    ...LOCALES.map((locale) => ({ hreflang: locale, href: siteUrl + pagePath(id, locale) })),
    { hreflang: "x-default", href: siteUrl + pagePath(id, "bg") },
  ];
}

export function sitemapXml(siteUrl: string): string {
  const urls = LOCALES.flatMap((locale) =>
    PAGES.map((page) => {
      const links = alternates(page.id, siteUrl)
        .map((link) => `    <xhtml:link rel="alternate" hreflang="${link.hreflang}" href="${link.href}"/>`)
        .join("\n");
      return `  <url>\n    <loc>${siteUrl}${pagePath(page.id, locale)}</loc>\n${links}\n  </url>`;
    }),
  );
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
    `${urls.join("\n")}\n</urlset>\n`
  );
}

/** The admin area stays out of search results (its pages also carry noindex). */
export function robotsTxt(siteUrl: string): string {
  return `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${siteUrl}/sitemap.xml\n`;
}
