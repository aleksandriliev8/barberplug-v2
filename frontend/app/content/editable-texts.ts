import type { Locale } from "~/i18n/locales";
import { MESSAGES } from "~/i18n/messages";
import { api } from "~/lib/api";
import { loadOnce } from "~/lib/load-once";

/** A title or one-line text. */
const LINE = 120;
/** The Learn More story. */
const STORY = 3000;

/**
 * Every Editable Text, with its limit and default wording. The backend (EditableTextKey.java)
 * lists the same keys. A text the Owner never changed, or any text while the API is unreachable,
 * shows its default, which is also what the prerendered page contains (ADR-0004).
 */
export const EDITABLE_TEXTS = {
  "home.headline": { maxLength: LINE, fallback: (l: Locale) => MESSAGES[l].home.headline },
  "home.subline": { maxLength: LINE, fallback: (l: Locale) => MESSAGES[l].home.subline },
  "learnMore.lead": { maxLength: LINE, fallback: (l: Locale) => MESSAGES[l].pages.learnMore.lead },
  "learnMore.storyTitle": { maxLength: LINE, fallback: (l: Locale) => MESSAGES[l].story.title },
  "learnMore.storyBody": { maxLength: STORY, fallback: (l: Locale) => MESSAGES[l].story.body },
  "shop.lead": { maxLength: LINE, fallback: (l: Locale) => MESSAGES[l].pages.shop.lead },
  "gallery.lead": { maxLength: LINE, fallback: (l: Locale) => MESSAGES[l].pages.gallery.lead },
  "location.lead": { maxLength: LINE, fallback: (l: Locale) => MESSAGES[l].pages.location.lead },
  "help.lead": { maxLength: LINE, fallback: (l: Locale) => MESSAGES[l].pages.help.lead },
} as const;

export type TextKey = keyof typeof EDITABLE_TEXTS;

export type Wording = { bg: string; en: string };

/** Only the texts the Owner changed (see EditableTextController). */
export type ChangedTexts = Partial<Record<TextKey, Wording>>;

export function defaultWording(key: TextKey): Wording {
  return { bg: EDITABLE_TEXTS[key].fallback("bg"), en: EDITABLE_TEXTS[key].fallback("en") };
}

/** Paragraphs of a multi-line text: a blank line starts a new one. */
export function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export function fetchChangedTexts(): Promise<ChangedTexts> {
  return api<ChangedTexts>("/api/texts");
}

/** For public pages: one request per page load, shared by every component. */
export const loadChangedTexts = loadOnce(fetchChangedTexts);

export function saveText(key: TextKey, wording: Wording): Promise<void> {
  return api(`/api/admin/texts/${key}`, { method: "PUT", body: wording });
}

export function resetText(key: TextKey): Promise<void> {
  return api(`/api/admin/texts/${key}`, { method: "DELETE" });
}
