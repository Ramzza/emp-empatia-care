import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { test } from "node:test";
import { apiRequest, db } from "./helpers";

const { faqPath } = await import("../lib/server/faq-store");

type Text = { ro: string; en: string; hu: string };
type FaqList = { faqs: Array<{ question: Text; answer: Text }> };
const text = (ro: string, en: string, hu: string): Text => ({ ro, en, hu });

async function adminAuth(ip: string) {
  const login = await apiRequest("/api/admin/login", "POST", { username: "clinic-admin", password: "test-admin-password-123" }, { ip });
  const cookie = login.headers.get("set-cookie")?.split(";")[0] || "";
  const session = await apiRequest("/api/admin/session", "GET", undefined, { cookie }).then((response) => response.json()) as { csrfToken: string };
  return { cookie, csrfToken: session.csrfToken, ip };
}

test("PRD-008: the public FAQ shows default health questions that only an administrator can replace", async () => {
  const initial = await apiRequest("/api/faq").then((response) => response.json()) as FaqList;
  assert.ok(initial.faqs.length > 0);
  assert.ok(initial.faqs.some((faq) => /112/.test(faq.answer.ro) && /112/.test(faq.answer.en) && /112/.test(faq.answer.hu)));

  const question = text("  Cum previn gripa?  ", "How do I prevent the flu?", "Hogyan előzhetem meg az influenzát?");
  const answer = text("Vaccinare anuală și igiena mâinilor.", "Yearly vaccination and hand hygiene.", "Évenkénti oltás és kézhigiénia.");
  const faqs = [{ question, answer }];
  const ip = "prd-008";
  assert.equal((await apiRequest("/api/admin/faq", "PUT", { faqs }, { ip })).status, 401);
  const auth = await adminAuth(ip);
  assert.equal((await apiRequest("/api/admin/faq", "PUT", { faqs }, { cookie: auth.cookie, ip })).status, 403);
  assert.equal((await apiRequest("/api/admin/faq", "PUT", { faqs }, { ...auth, origin: "https://attacker.example" })).status, 403);
  for (const body of [
    { faqs, extra: true },
    { faqs: "not-a-list" },
    { faqs: [{ question: { ...question, ro: "" }, answer }] },
    { faqs: [{ question, answer, author: "x" }] },
    { faqs: [{ question: "Întrebare", answer: "Răspuns" }] },
    { faqs: [{ question: { ro: "Întrebare", en: "Question" }, answer }] },
    { faqs: [{ question: { ...question, de: "Frage" }, answer }] },
    { faqs: [{ question: { ...question, hu: "Q".repeat(201) }, answer }] },
    { faqs: [{ question, answer: { ...answer, en: "A".repeat(1501) } }] },
    { faqs: Array.from({ length: 31 }, () => ({ question, answer })) },
  ]) {
    assert.equal((await apiRequest("/api/admin/faq", "PUT", body, auth)).status, 400, JSON.stringify(body).slice(0, 80));
  }
  assert.deepEqual(await apiRequest("/api/faq").then((response) => response.json()), initial);

  const saved = await apiRequest("/api/admin/faq", "PUT", { faqs }, auth);
  assert.equal(saved.status, 200);
  const expected = { faqs: [{ question: { ...question, ro: "Cum previn gripa?" }, answer }] };
  assert.deepEqual(await saved.json(), expected);
  assert.deepEqual(await apiRequest("/api/faq").then((response) => response.json()), expected);
  assert.deepEqual(JSON.parse(readFileSync(faqPath(), "utf8")), expected.faqs);

  // A file saved before translations existed shows its single text in every language.
  writeFileSync(faqPath(), JSON.stringify([{ question: " Întrebare veche ", answer: "Răspuns vechi" }]));
  assert.deepEqual(await apiRequest("/api/faq").then((response) => response.json()), {
    faqs: [{ question: text("Întrebare veche", "Întrebare veche", "Întrebare veche"), answer: text("Răspuns vechi", "Răspuns vechi", "Răspuns vechi") }],
  });

  assert.equal((await apiRequest("/api/admin/faq", "PUT", { faqs: [] }, auth)).status, 200);
  assert.deepEqual(await apiRequest("/api/faq").then((response) => response.json()), { faqs: [] });

  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name").all();
  assert.deepEqual(tables, [{ name: "appointments" }, { name: "authorized_patients" }]);
});
