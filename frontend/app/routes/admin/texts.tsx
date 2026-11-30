import { useState } from "react";

import { ADMIN } from "~/admin/messages";
import { TextEditor } from "~/admin/texts/text-editor";
import { ToastRegion, useToast } from "~/admin/toast";
import { EDITABLE_TEXTS, fetchChangedTexts, type ChangedTexts, type TextKey } from "~/content/editable-texts";

import type { Route } from "./+types/texts";

export async function clientLoader() {
  return { changed: await fetchChangedTexts() };
}

type Group = keyof typeof ADMIN.texts.groups;

/** Texts grouped by the page they appear on: the part of the key before the dot. */
const GROUPS = Object.keys(ADMIN.texts.groups).map((group) => ({
  group: group as Group,
  keys: (Object.keys(EDITABLE_TEXTS) as TextKey[]).filter((key) => key.startsWith(`${group}.`)),
}));

export default function AdminTexts({ loaderData }: Route.ComponentProps) {
  const t = ADMIN.texts;
  const [changed, setChanged] = useState<ChangedTexts>(loaderData.changed);
  const { toast, show } = useToast();

  return (
    <>
      <h1 className="type-heading text-h2">{ADMIN.nav.texts}</h1>
      <p className="mt-4 mb-8 max-w-[65ch] text-fg-muted">{t.lead}</p>

      <div className="grid max-w-4xl gap-12">
        {GROUPS.map(({ group, keys }) => (
          <section key={group} aria-labelledby={`texts-${group}`}>
            <h2 id={`texts-${group}`} className="type-heading text-h3">
              {t.groups[group]}
            </h2>
            <div className="mt-4 grid gap-4">
              {keys.map((key) => (
                <TextEditor
                  key={key}
                  textKey={key}
                  changed={changed[key]}
                  onSaved={(savedKey, wording) => {
                    setChanged((current) => ({ ...current, [savedKey]: wording }));
                    show(wording ? t.saved : t.resetDone);
                  }}
                  onError={(message) => show(message, "error")}
                />
              ))}
            </div>
          </section>
        ))}
      </div>

      <ToastRegion toast={toast} />
    </>
  );
}
