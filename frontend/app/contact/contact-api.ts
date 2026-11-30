import type { Locale } from "~/i18n/locales";
import { api } from "~/lib/api";

/** Limits kept in step with ContactMessageController. */
export const LIMITS = { name: 100, email: 254, phone: 40, message: 2000 } as const;

export type ContactMessage = {
  name: string;
  email: string;
  phone: string;
  message: string;
  locale: Locale;
  /** Honeypot: always empty when a person fills in the form. */
  website: string;
};

export function sendContactMessage(message: ContactMessage): Promise<void> {
  return api("/api/contact-messages", { method: "POST", body: message });
}
