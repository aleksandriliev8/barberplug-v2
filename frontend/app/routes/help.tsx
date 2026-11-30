import { SectionPage } from "~/components/section-page";
import { SHOP } from "~/config/shop";
import { ContactForm } from "~/contact/contact-form";
import { sectionMeta } from "~/i18n/meta";
import { useMessages } from "~/i18n/use-locale";

import type { Route } from "./+types/help";

export function meta({ params }: Route.MetaArgs) {
  return sectionMeta("help", params.lang);
}

export default function Page() {
  const t = useMessages().contact;

  return (
    <SectionPage id="help">
      <p className="mb-12 text-fg-muted">
        {t.callUs}{" "}
        <a
          href={`tel:${SHOP.phone.replace(/\s/g, "")}`}
          className="text-fg underline underline-offset-4 transition-colors duration-150 hover:text-fg-muted"
        >
          {SHOP.phone}
        </a>
      </p>
      <ContactForm />
    </SectionPage>
  );
}
