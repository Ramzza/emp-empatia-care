import { intlLocale } from "./i18n/locales";
import type { Locale } from "./i18n/locales";

export function clinicDate(value: string, locale: Locale, options: Intl.DateTimeFormatOptions = {}): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    timeZone: "Europe/Bucharest", day: "numeric", month: "long", weekday: "long", ...options,
  }).format(new Date(value));
}

export function clinicTime(value: string, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    timeZone: "Europe/Bucharest", hour: "2-digit", minute: "2-digit",
  }).format(new Date(value));
}
