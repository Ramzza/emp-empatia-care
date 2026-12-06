import { faq as en } from "../i18n/en/faq";
import { faq as hu } from "../i18n/hu/faq";
import { faq as ro } from "../i18n/ro/faq";
import type { FaqEntry } from "../shared";

// Shown until an administrator saves the FAQ for the first time. The language
// files list the same questions in the same order.
export const defaultFaqs: FaqEntry[] = ro.map((entry, index) => ({
  question: { ro: entry.question, en: en[index]?.question ?? entry.question, hu: hu[index]?.question ?? entry.question },
  answer: { ro: entry.answer, en: en[index]?.answer ?? entry.answer, hu: hu[index]?.answer ?? entry.answer },
}));
