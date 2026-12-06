import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { locales } from "../i18n/locales";
import type { LocalizedText } from "../i18n/locales";
import type { ServerErrorKey } from "../i18n/server-messages";
import { faqLimits } from "../shared";
import type { FaqEntry } from "../shared";
import { databasePath } from "./database";
import { defaultFaqs } from "./faq-defaults";

type FaqError = Extract<ServerErrorKey, `faq${string}`>;

// FAQ content is public clinic text, not patient data, so it lives in a JSON
// file beside the database instead of SQLite (which holds only patient tables).
export function faqPath(): string {
  return join(dirname(databasePath()), "faq.json");
}

// The admin API requires every language. A file saved before FAQs were translated
// holds one text per field, which is shown in every language until it is re-saved.
function parseText(value: unknown, legacy: boolean): LocalizedText | FaqError {
  if (legacy && typeof value === "string") return { ro: value.trim(), en: value.trim(), hu: value.trim() };
  const fields = typeof value === "object" && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : {};
  const texts = locales.map((code) => typeof fields[code] === "string" ? (fields[code] as string).trim() : "");
  const [ro = "", en = "", hu = ""] = texts;
  let result: LocalizedText | FaqError = { ro, en, hu };
  if (Object.keys(fields).sort().join(",") !== [...locales].sort().join(",") || texts.some((text) => !text)) {
    result = "faqIncomplete";
  }
  return result;
}

function parseEntry(item: unknown, legacy: boolean): FaqEntry | FaqError {
  const fields = typeof item === "object" && item !== null ? item as Record<string, unknown> : {};
  const question = parseText(fields.question, legacy);
  const answer = parseText(fields.answer, legacy);
  let result: FaqEntry | FaqError;
  if (Object.keys(fields).sort().join(",") !== "answer,question") result = "faqIncomplete";
  else if (typeof question === "string" || typeof answer === "string") result = "faqIncomplete";
  else if (locales.some((code) => question[code].length > faqLimits.question || answer[code].length > faqLimits.answer)) {
    result = "faqTooLong";
  } else result = { question, answer };
  return result;
}

export function parseFaqs(value: unknown, legacy = false): FaqEntry[] | FaqError {
  let result: FaqEntry[] | FaqError;
  if (!Array.isArray(value)) result = "faqInvalid";
  else if (value.length > faqLimits.entries) result = "faqTooMany";
  else {
    const entries = value.map((item) => parseEntry(item, legacy));
    const error = entries.find((entry) => typeof entry === "string");
    result = error ?? entries as FaqEntry[];
  }
  return result;
}

export function readFaqs(): FaqEntry[] {
  let parsed: FaqEntry[] | FaqError | "unreadable" = defaultFaqs;
  try {
    parsed = parseFaqs(JSON.parse(readFileSync(faqPath(), "utf8")), true);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") parsed = "unreadable";
  }
  if (typeof parsed === "string") {
    console.error("FAQ file is invalid; showing the default questions.");
    parsed = defaultFaqs;
  }
  return parsed;
}

export function writeFaqs(faqs: FaqEntry[]): void {
  const path = faqPath();
  const temporary = `${path}.${process.pid}.tmp`;
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(temporary, `${JSON.stringify(faqs, null, 2)}\n`, { mode: 0o600 });
  renameSync(temporary, path);
}
