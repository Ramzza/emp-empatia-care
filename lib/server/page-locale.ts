import { cookies } from "next/headers";
import { cache } from "react";
import { localeCookie, parseLocale } from "../i18n/locales";
import type { Locale } from "../i18n/locales";
import { messages } from "../i18n/messages";
import type { Messages } from "../i18n/messages";

// Reading the cookie makes every page render per request, which the CSP nonce needs anyway.
export const pageLocale = cache(async (): Promise<Locale> => {
  return parseLocale((await cookies()).get(localeCookie)?.value);
});

export async function pageMessages(): Promise<Messages> {
  return messages[await pageLocale()];
}
