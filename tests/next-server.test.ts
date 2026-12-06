import assert from "node:assert/strict";
import { test } from "node:test";
import { server } from "./next-harness";

test("PRD-006: Next.js serves the React portal pages with framing protection", async () => {
  const home = await fetch(server.baseUrl);
  const html = await home.text();
  assert.equal(home.status, 200);
  assert.match(html, /Grija începe/);
  assert.match(html, /Dr\. Test Alfa[\s\S]*Dr\. Test Beta[\s\S]*Str\. Test nr\. 2[\s\S]*href="tel:\+40200111222"/);
  assert.match(home.headers.get("content-security-policy") || "", /frame-ancestors 'none'/);
  assert.equal(home.headers.get("x-frame-options"), "DENY");
  const [booking, admin, doctors] = await Promise.all([
    fetch(`${server.baseUrl}/book`),
    fetch(`${server.baseUrl}/admin`),
    fetch(`${server.baseUrl}/api/doctors`),
  ]);
  const bookingHtml = await booking.text();
  assert.match(bookingHtml, /Confirmă programarea/);
  assert.match(bookingHtml, />Ziua</);
  assert.doesNotMatch(bookingHtml, /Ziua preferată/);
  assert.match(await admin.text(), /Programări active/);
  assert.deepEqual((await doctors.json() as { doctors: unknown[] }).doctors.length, 2);
});

test("PRD-004: the admin page is reachable only by direct URL and is not indexed", async () => {
  for (const path of ["/", "/book", "/faq"]) {
    assert.doesNotMatch(await fetch(`${server.baseUrl}${path}`).then((response) => response.text()), /href="\/admin"/, path);
  }
  const admin = await fetch(`${server.baseUrl}/admin`);
  assert.equal(admin.status, 200);
  assert.match(await admin.text(), /<meta name="robots" content="noindex, nofollow"/);
});

test("PRD-008: the public FAQ page is linked from the clinic site", async () => {
  assert.match(await fetch(server.baseUrl).then((response) => response.text()), /href="\/faq"/);
  const faq = await fetch(`${server.baseUrl}/faq`);
  assert.equal(faq.status, 200);
  assert.match(await faq.text(), /Întrebări frecvente[\s\S]*112/);
});

test("PRD-011: pages render in the visitor's chosen language, Romanian by default", async () => {
  const page = (path: string, lang?: string) =>
    fetch(`${server.baseUrl}${path}`, lang ? { headers: { Cookie: `empatia_lang=${lang}` } } : {}).then((response) => response.text());
  for (const path of ["/", "/book", "/faq", "/admin", `/cancel/${"a".repeat(64)}`]) {
    const html = await page(path);
    assert.match(html, /<html lang="ro"/, path);
    assert.match(html, /<form[^>]*action="\/api\/locale"[\s\S]*value="ro"[\s\S]*value="en"[\s\S]*value="hu"/, path);
    for (const code of ["ro", "en", "hu"]) {
      assert.match(html, new RegExp(`value="${code}"[^>]*><span aria-hidden="true"[^>]*data-flag="${code}"[^>]*><svg`), `${path} ${code} flag`);
    }
  }
  const ro = await page("/");
  assert.match(ro, /Grija începe[\s\S]*Medic de medicina muncii/);
  const en = await page("/", "en");
  assert.match(en, /<html lang="en"/);
  assert.match(en, /<title>Empatia — care that listens<\/title>/);
  assert.match(en, /Care begins[\s\S]*Occupational physician/);
  const hu = await page("/", "hu");
  assert.match(hu, /<html lang="hu"/);
  assert.match(hu, /A gondoskodás[\s\S]*MAROSVÁSÁRHELY[\s\S]*Medic de medicina muncii/);
  assert.match(await page("/book", "en"), /Confirm appointment/);
  assert.match(await page("/faq", "hu"), /Gyakori kérdések[\s\S]*Mikor hívjam a 112-t/);
  assert.match(await page("/faq", "en"), /Answers for your health[\s\S]*When should I call 112 instead/);
  assert.doesNotMatch(await page("/faq", "en"), /Când ar trebui să sun la 112/);
  assert.match(await page("/", "xx"), /<html lang="ro"[\s\S]*Grija începe/);
});
