import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { FaqEntry } from "../shared";
import { databasePath } from "./database";
import { defaultFaqs } from "./faq-defaults";

export const faqLimits = { entries: 30, question: 200, answer: 1500 };

// FAQ content is public clinic text, not patient data, so it lives in a JSON
// file beside the database instead of SQLite (which holds only patient tables).
export function faqPath(): string {
  return join(dirname(databasePath()), "faq.json");
}

function parseEntry(item: unknown): FaqEntry | string {
  const fields = typeof item === "object" && item !== null ? item as Record<string, unknown> : {};
  const question = typeof fields.question === "string" ? fields.question.trim() : "";
  const answer = typeof fields.answer === "string" ? fields.answer.trim() : "";
  let result: FaqEntry | string = { question, answer };
  if (Object.keys(fields).sort().join(",") !== "answer,question" || !question || !answer) {
    result = "Fiecare întrebare are nevoie de text și de răspuns.";
  } else if (question.length > faqLimits.question || answer.length > faqLimits.answer) {
    result = `Întrebarea poate avea cel mult ${faqLimits.question} caractere, iar răspunsul ${faqLimits.answer}.`;
  }
  return result;
}

export function parseFaqs(value: unknown): FaqEntry[] | string {
  let result: FaqEntry[] | string;
  if (!Array.isArray(value)) result = "Lista de întrebări nu este validă.";
  else if (value.length > faqLimits.entries) result = `Sunt permise cel mult ${faqLimits.entries} întrebări.`;
  else {
    const entries = value.map(parseEntry);
    const error = entries.find((entry) => typeof entry === "string");
    result = error ?? entries as FaqEntry[];
  }
  return result;
}

export function readFaqs(): FaqEntry[] {
  let parsed: FaqEntry[] | string = defaultFaqs;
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
