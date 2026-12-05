import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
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

function parseEntry(item: unknown): FaqEntry | FaqError {
  const fields = typeof item === "object" && item !== null ? item as Record<string, unknown> : {};
  const question = typeof fields.question === "string" ? fields.question.trim() : "";
  const answer = typeof fields.answer === "string" ? fields.answer.trim() : "";
  let result: FaqEntry | FaqError = { question, answer };
  if (Object.keys(fields).sort().join(",") !== "answer,question" || !question || !answer) {
    result = "faqIncomplete";
  } else if (question.length > faqLimits.question || answer.length > faqLimits.answer) {
    result = "faqTooLong";
  }
  return result;
}

export function parseFaqs(value: unknown): FaqEntry[] | FaqError {
  let result: FaqEntry[] | FaqError;
  if (!Array.isArray(value)) result = "faqInvalid";
  else if (value.length > faqLimits.entries) result = "faqTooMany";
  else {
    const entries = value.map(parseEntry);
    const error = entries.find((entry) => typeof entry === "string");
    result = error ?? entries as FaqEntry[];
  }
  return result;
}

export function readFaqs(): FaqEntry[] {
  let parsed: FaqEntry[] | FaqError | "unreadable" = defaultFaqs;
  try {
    parsed = parseFaqs(JSON.parse(readFileSync(faqPath(), "utf8")));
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
