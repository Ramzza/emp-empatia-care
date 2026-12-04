import assert from "node:assert/strict";
import { test } from "node:test";
import { apiRequest, db, hashCnp, jsonRequest, nextWeekday } from "./helpers";

test("PRD-007: an administrator can register a CNP hash write-only, without a read path", async () => {
  const cnp = "2950101123456";
  const cnpHash = hashCnp(cnp);
  const ip = "prd-007";
  assert.equal((await jsonRequest("/api/admin/patients", { cnpHash }, { ip })).status, 401);
  const login = await jsonRequest("/api/admin/login", { username: "clinic-admin", password: "test-admin-password-123" }, { ip });
  const cookie = login.headers.get("set-cookie")?.split(";")[0] || "";
  const session = await apiRequest("/api/admin/session", "GET", undefined, { cookie }).then((response) => response.json()) as { csrfToken: string };
  const auth = { cookie, csrfToken: session.csrfToken, ip };
  assert.equal((await jsonRequest("/api/admin/patients", { cnpHash }, { cookie, ip })).status, 403);
  assert.equal((await jsonRequest("/api/admin/patients", { cnpHash }, { ...auth, origin: "https://attacker.example" })).status, 403);
  assert.equal((await jsonRequest("/api/admin/patients", { cnp }, auth)).status, 400);
  assert.equal((await jsonRequest("/api/admin/patients", { cnpHash, note: "x" }, auth)).status, 400);
  assert.equal((await jsonRequest("/api/admin/patients", { cnpHash: "not-a-hash" }, auth)).status, 400);

  const first = await jsonRequest("/api/admin/patients", { cnpHash }, auth);
  const repeat = await jsonRequest("/api/admin/patients", { cnpHash }, auth);
  assert.equal(first.status, 200);
  assert.equal(repeat.status, first.status);
  assert.deepEqual(await repeat.json(), await first.json());
  assert.deepEqual(db.prepare("SELECT cnp_hash FROM authorized_patients WHERE cnp_hash = ?").all(cnpHash), [{ cnp_hash: cnpHash }]);

  for (const method of ["GET", "PUT", "PATCH", "DELETE"]) {
    assert.equal((await apiRequest("/api/admin/patients", method, undefined, { cookie })).status, 404);
  }

  const availability = await apiRequest(`/api/availability?doctorId=alpha&date=${nextWeekday()}`).then((response) => response.json()) as { slots: string[] };
  const booking = await jsonRequest("/api/appointments", { cnpHash, doctorId: "alpha", startsAt: availability.slots.at(-1), email: "registered@example.test" }, { ip });
  assert.equal(booking.status, 201);
});
