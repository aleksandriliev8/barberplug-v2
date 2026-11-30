import { ArrowUpRight } from "lucide-react";

import { SectionPage } from "~/components/section-page";
import { SHOP, shopAddress } from "~/config/shop";
import { OpeningHoursPanel } from "~/hours/opening-hours-panel";
import { pageMeta } from "~/i18n/meta";
import { useLocale, useMessages } from "~/i18n/use-locale";

import type { Route } from "./+types/location";

export function meta({ params }: Route.MetaArgs) {
  return pageMeta("location", params.lang);
}

export default function Page() {
  const locale = useLocale();
  const t = useMessages();

  return (
    <SectionPage id="location">
      <div className="grid gap-16 lg:grid-cols-2">
        <section aria-labelledby="address-title">
          <h2 id="address-title" className="type-heading text-h2">
            {t.location.addressTitle}
          </h2>
          <address className="mt-8 not-italic">{shopAddress(locale)}</address>
          <a
            href={SHOP.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="type-label mt-8 inline-flex min-h-12 items-center gap-2 border border-fg px-8 transition-colors duration-200 hover:bg-fg hover:text-bg"
          >
            {t.location.openInMaps}
            <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.5} />
            <span className="sr-only">{t.opensInNewTab}</span>
          </a>
        </section>
        <OpeningHoursPanel />
      </div>
    </SectionPage>
  );
}
