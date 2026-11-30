import { useCallback, useEffect, useState } from "react";

import { useLocale } from "~/i18n/use-locale";

import { EDITABLE_TEXTS, loadChangedTexts, type ChangedTexts, type TextKey } from "./editable-texts";

/**
 * Returns `text(key)`: the Owner's wording in the page's Locale, or the default. The first
 * render (and the prerendered HTML) uses the defaults; the Owner's changes arrive after the
 * page loads, so an edit shows to Visitors without a rebuild (ADR-0004). If the API is down,
 * the defaults simply stay.
 */
export function useEditableText() {
  const locale = useLocale();
  const [changed, setChanged] = useState<ChangedTexts>({});

  useEffect(() => {
    let active = true;
    loadChangedTexts()
      .then((texts) => {
        if (active) setChanged(texts);
      })
      .catch(() => {
        // Keep the defaults.
      });
    return () => {
      active = false;
    };
  }, []);

  return useCallback(
    (key: TextKey) => changed[key]?.[locale] || EDITABLE_TEXTS[key].fallback(locale),
    [changed, locale],
  );
}
