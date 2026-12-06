"use client";

import { useMessages } from "../lib/client/i18n";
import { localeNames, locales } from "../lib/i18n/locales";
import type { Locale } from "../lib/i18n/locales";
import { faqLimits } from "../lib/shared";
import type { FaqEntry } from "../lib/shared";
import { Flag } from "./flag";

export type FaqField = keyof FaqEntry;
const field = "mt-2 w-full rounded border border-ink/15 px-3 py-2 font-normal";

// The question and answer of one FAQ entry, in every language the public page offers.
export function FaqEntryFields({ entry, onChange }: {
  entry: FaqEntry;
  onChange: (field: FaqField, locale: Locale, value: string) => void;
}) {
  const t = useMessages().admin.faq;
  return locales.map((code) => (
    <fieldset className="mt-4 rounded border border-ink/10 p-4" key={code}>
      <legend className="flex items-center gap-2 px-1 text-xs font-semibold"><Flag locale={code} />{localeNames[code]}</legend>
      <label className="block text-xs font-semibold">{t.question}
        <input className={field} lang={code} value={entry.question[code]} maxLength={faqLimits.question} required
          onChange={(event) => onChange("question", code, event.target.value)} />
      </label>
      <label className="mt-3 block text-xs font-semibold">{t.answer}
        <textarea className={`${field} min-h-24`} lang={code} value={entry.answer[code]} maxLength={faqLimits.answer} required
          onChange={(event) => onChange("answer", code, event.target.value)} />
      </label>
    </fieldset>
  ));
}
