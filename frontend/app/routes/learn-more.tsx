import { SectionPage } from "~/components/section-page";
import { paragraphs } from "~/content/editable-texts";
import { useEditableText } from "~/content/use-editable-text";
import { sectionMeta } from "~/i18n/meta";

import type { Route } from "./+types/learn-more";

export function meta({ params }: Route.MetaArgs) {
  return sectionMeta("learnMore", params.lang);
}

export default function Page() {
  const text = useEditableText();

  return (
    <SectionPage id="learnMore">
      <article className="max-w-[65ch]">
        <h2 className="type-heading text-h2">{text("learnMore.storyTitle")}</h2>
        {paragraphs(text("learnMore.storyBody")).map((paragraph, index) => (
          <p key={index} className="mt-6">
            {paragraph}
          </p>
        ))}
      </article>
    </SectionPage>
  );
}
