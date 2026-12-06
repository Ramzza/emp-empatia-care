"use client";

import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import { defaultLocale } from "../i18n/locales";
import type { Locale } from "../i18n/locales";
import { messages } from "../i18n/messages";
import type { Messages } from "../i18n/messages";

const LocaleContext = createContext<Locale>(defaultLocale);

// The root layout passes the cookie's locale; a language switch refreshes it in place.
export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext value={locale}>{children}</LocaleContext>;
}

export function useLocale(): Locale {
  return useContext(LocaleContext);
}

export function useMessages(): Messages {
  return messages[useLocale()];
}
