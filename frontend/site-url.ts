/**
 * The public site's address, used for canonical URLs, hreflang links, share previews and the
 * sitemap. Set SITE_URL when building; Stage 8 sets the real domain.
 */
const PLACEHOLDER = "https://barberplug.example"; // TODO-CONTENT: the real domain

export function resolveSiteUrl(value: string | undefined = process.env.SITE_URL): string {
  const url = new URL(value || PLACEHOLDER);
  if (url.protocol !== "https:") {
    throw new Error(`SITE_URL must start with https:// (got ${url.href})`);
  }
  return url.origin;
}
