import assert from "node:assert/strict";
import { test } from "node:test";
import { apiRequest, hashCnp, jsonRequest, nextWeekday, seedCnp, sentEmails, testClinic } from "./helpers";

const { handleApiRequest } = await import("../lib/server/api");
const { parseClinicConfig } = await import("../lib/server/clinic-validation");
const { messages } = await import("../lib/i18n/messages");
const { serverMessages } = await import("../lib/i18n/server-messages");
const { defaultFaqs } = await import("../lib/server/faq-defaults");

function formPost(body: string, origin = "http://localhost"): Promise<Response> {
  return handleApiRequest(new Request("http://localhost/api/locale", {
    method: "POST", body, headers: { Origin: origin, "Content-Type": "application/x-www-form-urlencoded" },
  }));
}

// Every key of the Romanian text exists in English and Hungarian with non-empty text.
function shape(value: unknown, path: string): string[] {
  if (typeof value === "function") return shape(value(1), path);
  if (typeof value === "string") return value.trim() ? [path] : [`${path} (empty)`];
  return Object.entries(value as object).flatMap(([key, child]) => shape(child, `${path}.${key}`));
}

test("PRD-011: the language switcher stores ro, en, or hu in a same-origin cookie and returns to the page", async () => {
  const saved = await jsonRequest("/api/locale", { lang: "hu" });
  assert.equal(saved.status, 200);
  assert.match(saved.headers.get("set-cookie") || "", /^empatia_lang=hu; Path=\/; Max-Age=31536000; SameSite=Lax; HttpOnly/);
  assert.equal((await jsonRequest("/api/locale", { lang: "de" })).status, 400);
  assert.equal((await jsonRequest("/api/locale", { lang: "en" }, { origin: "https://attacker.example" })).status, 403);
  assert.equal((await formPost("lang=en&next=%2Fbook", "https://attacker.example")).status, 403);

  const redirected = await formPost("lang=en&next=%2Fcancel%2Fabc");
  assert.equal(redirected.status, 303);
  assert.equal(redirected.headers.get("location"), "/cancel/abc");
  assert.match(redirected.headers.get("set-cookie") || "", /^empatia_lang=en;/);
  // Browsers drop the tab in "/\t/x" and read it as "//x", another host.
  for (const next of ["//attacker.example", "/\\attacker.example", "/\t/attacker.example", "https://attacker.example", ""]) {
    assert.equal((await formPost(`lang=ro&next=${encodeURIComponent(next)}`)).headers.get("location"), "/", JSON.stringify(next));
  }
  assert.equal((await formPost("lang=ro")).headers.get("location"), "/");
});

test("PRD-011: API errors and the confirmation email follow the visitor's language", async () => {
  const invalid = `/api/availability?doctorId=missing&date=${nextWeekday()}`;
  const errorIn = async (cookie?: string) =>
    (await apiRequest(invalid, "GET", undefined, cookie ? { cookie } : {}).then((response) => response.json()) as { error: string }).error;
  assert.equal(await errorIn(), serverMessages.ro.errors.invalidClinician);
  assert.equal(await errorIn("empatia_lang=en"), "Choose a valid clinician.");
  assert.equal(await errorIn("other=1; empatia_lang=hu"), "Válasszon érvényes orvost.");
  assert.equal(await errorIn("empatia_lang=xx"), serverMessages.ro.errors.invalidClinician);

  const doctorId = testClinic.doctors[0]?.id || "";
  const slots = await apiRequest(`/api/availability?doctorId=${doctorId}&date=${nextWeekday()}`).then((response) => response.json()) as { slots: string[] };
  for (const [index, [cookie, subject, label]] of [
    ["empatia_lang=en", "Appointment confirmation - Empatia", "Date and time:"],
    ["empatia_lang=hu", "Időpont-visszaigazolás - Empatia", "Dátum és időpont:"],
  ].entries() as Iterable<[number, [string, string, string]]>) {
    const cnp = `55500000000${index}0`;
    await seedCnp(cnp);
    const booking = await jsonRequest("/api/appointments", {
      cnpHash: hashCnp(cnp), doctorId, startsAt: slots.slots[index], email: "patient@example.test",
    }, { cookie, ip: "prd-011" });
    assert.equal(booking.status, 201);
    assert.equal(sentEmails.at(-1)?.subject, subject);
    assert.match(sentEmails.at(-1)?.text || "", new RegExp(`${label} .+\\n`));
  }
});

test("PRD-011: every page and server text exists in Romanian, English, and Hungarian", () => {
  const expected = shape(messages.ro, "messages");
  assert.deepEqual(shape(messages.en, "messages"), expected);
  assert.deepEqual(shape(messages.hu, "messages"), expected);
  assert.deepEqual(shape(serverMessages.en, "server"), shape(serverMessages.ro, "server"));
  assert.deepEqual(shape(serverMessages.hu, "server"), shape(serverMessages.ro, "server"));
  assert.notEqual(messages.en.site.hero.intro, messages.ro.site.hero.intro);
  assert.notEqual(messages.hu.site.hero.intro, messages.ro.site.hero.intro);
});

test("PRD-011: the built-in FAQ is written in Romanian, English, and Hungarian", async () => {
  const [ro, en, hu] = [(await import("../lib/i18n/ro/faq")).faq, (await import("../lib/i18n/en/faq")).faq, (await import("../lib/i18n/hu/faq")).faq];
  assert.equal(en.length, ro.length);
  assert.equal(hu.length, ro.length);
  assert.ok(defaultFaqs.length > 0);
  for (const faq of defaultFaqs) {
    for (const field of [faq.question, faq.answer]) {
      assert.ok(field.ro.trim() && field.en.trim() && field.hu.trim());
      assert.notEqual(field.en, field.ro);
      assert.notEqual(field.hu, field.ro);
    }
  }
});

test("PRD-011: doctor roles may be translated in the clinic configuration", () => {
  const withRole = (role: unknown) => parseClinicConfig({ ...testClinic, doctors: [{ id: "alpha", name: "Dr. Test Alfa", role }], defaultDoctorId: "alpha" });
  assert.deepEqual(withRole("Medic de familie").doctors[0]?.role, { ro: "Medic de familie", en: "Medic de familie", hu: "Medic de familie" });
  assert.deepEqual(withRole({ ro: "Medic de familie", en: "Family doctor" }).doctors[0]?.role, { ro: "Medic de familie", en: "Family doctor", hu: "Medic de familie" });
  assert.throws(() => withRole({ ro: "Medic", de: "Arzt" }), /Clinic configuration: doctors\[0\]\.role has unknown fields/);
  assert.throws(() => withRole(["Medic"]), /Clinic configuration/);
});
