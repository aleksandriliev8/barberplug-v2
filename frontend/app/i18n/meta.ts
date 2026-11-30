import type { MetaDescriptor } from "react-router";

import { SHOP } from "~/config/shop";
import { alternates, pagePath, type PageId } from "~/seo/pages";

import { DEFAULT_LOCALE, isLocale, otherLocale, type Locale } from "./locales";
import { MESSAGES } from "./messages";

/** Share preview image (1200×630). TODO-CONTENT: replace with a real photo of the shop. */
export const OG_IMAGE = { path: "/og-image.png", width: 1200, height: 630 };

const OG_LOCALE: Record<Locale, string> = { bg: "bg_BG", en: "en_US" };

export function pageTitle(id: PageId, locale: Locale): string {
  const t = MESSAGES[locale];
  const city = SHOP.city[locale];
  return id === "home" ? t.seo.homeTitle(city) : `${t.sections[id]} | ${SHOP.name} ${city}`;
}

/**
 * Everything a public page needs for search and sharing: title, description, canonical URL,
 * hreflang links to its other Locale (ADR-0005), and Open Graph tags. Home also carries the
 * shop's details as schema.org data. These are fixed at build time, in the prerendered HTML.
 */
export function pageMeta(id: PageId, lang: string | undefined, siteUrl: string = __SITE_URL__): MetaDescriptor[] {
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const t = MESSAGES[locale];
  const title = pageTitle(id, locale);
  const description = t.seo.descriptions[id];
  const url = siteUrl + pagePath(id, locale);
  const image = siteUrl + OG_IMAGE.path;

  const tags: MetaDescriptor[] = [
    { title },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },
    ...alternates(id, siteUrl).map((link) => ({
      tagName: "link",
      rel: "alternate",
      hrefLang: link.hreflang,
      href: link.href,
    })),
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: SHOP.name },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:locale", content: OG_LOCALE[locale] },
    { property: "og:locale:alternate", content: OG_LOCALE[otherLocale(locale)] },
    { property: "og:image", content: image },
    { property: "og:image:width", content: String(OG_IMAGE.width) },
    { property: "og:image:height", content: String(OG_IMAGE.height) },
    { property: "og:image:alt", content: t.seo.ogImageAlt },
    { name: "twitter:card", content: "summary_large_image" },
  ];

  if (id === "home") {
    tags.push({ "script:ld+json": shopData(locale, siteUrl) });
  }
  return tags;
}

/**
 * The shop as a schema.org HairSalon, so search engines can show its details. Opening Hours
 * are left out on purpose: they change in the admin area, and this copy is fixed until the next
 * deploy. Google takes hours from the shop's Business Profile instead.
 */
function shopData(locale: Locale, siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "HairSalon",
    name: SHOP.name,
    url: siteUrl + pagePath("home", locale),
    image: siteUrl + OG_IMAGE.path,
    telephone: SHOP.phone.replace(/\s/g, ""),
    address: {
      "@type": "PostalAddress",
      streetAddress: SHOP.street[locale],
      addressLocality: SHOP.city[locale],
      addressCountry: "BG",
    },
    sameAs: SHOP.socials.map((social) => social.url),
  };
}
