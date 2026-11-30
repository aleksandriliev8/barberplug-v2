import type { ReactNode } from "react";

import { useEditableText } from "~/content/use-editable-text";
import type { SectionId } from "~/i18n/sections";
import { useMessages } from "~/i18n/use-locale";

/** Page title + lead (an Editable Text), then the Section's own content. */
export function SectionPage({ id, children }: { id: SectionId; children?: ReactNode }) {
  const t = useMessages();
  const text = useEditableText();

  return (
    <section className="container-page section-pad">
      <h1 className="type-heading text-h1">{t.sections[id]}</h1>
      <p className="mt-6 max-w-[65ch] text-fg-muted">{text(`${id}.lead`)}</p>
      {children && <div className="mt-12 lg:mt-16">{children}</div>}
    </section>
  );
}
