export const locales = ["ro", "en", "hu"] as const;
export type Locale = (typeof locales)[number];
export type LocalizedText = Record<Locale, string>;

// Romanian is the clinic's language; visitors switch explicitly, so the
// browser's Accept-Language header is deliberately not consulted.
export const defaultLocale: Locale = "ro";
export const localeCookie = "empatia_lang";
export const localeNames: LocalizedText = { ro: "Română", en: "English", hu: "Magyar" };
const intlLocales: LocalizedText = { ro: "ro-RO", en: "en-GB", hu: "hu-HU" };

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}

export function parseLocale(value: unknown): Locale {
  return isLocale(value) ? value : defaultLocale;
}

export function intlLocale(locale: Locale): string {
  return intlLocales[locale];
}
