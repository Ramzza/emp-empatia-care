import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import type { ChildProcess } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:http";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { after, before } from "node:test";

// Starts the production Next.js build once for the importing test file.
const folder = mkdtempSync(join(tmpdir(), "empatia-next-"));
writeFileSync(join(folder, "clinic.json"), JSON.stringify({
  doctors: [{ id: "alpha", name: "Dr. Test Alfa", role: "Medic de familie" }, { id: "beta", name: "Dr. Test Beta", role: { ro: "Medic de medicina muncii", en: "Occupational physician" } }],
  defaultDoctorId: "beta", contact: { address: ["Str. Test nr. 2"], phones: [{ display: "0200 111 222", tel: "+40200111222" }] },
}));
let child: ChildProcess | undefined;
export const server = { baseUrl: "" };
let baseUrl = "";
let serverLogs = "";

async function freePort(): Promise<number> {
  const probe = createServer();
  probe.listen(0, "127.0.0.1");
  await once(probe, "listening");
  const address = probe.address();
  if (!address || typeof address === "string") throw new Error("Could not allocate a test port.");
  await new Promise<void>((resolveClose, reject) => probe.close((error) => error ? reject(error) : resolveClose()));
  return address.port;
}

before(async () => {
  const port = await freePort();
  baseUrl = `http://127.0.0.1:${port}`;
  child = spawn(process.execPath, [
    resolve("node_modules/next/dist/bin/next"), "start", "--hostname", "127.0.0.1", "--port", String(port),
  ], {
    env: {
      ...process.env, NODE_ENV: "production", PORT: String(port),
      PUBLIC_ORIGIN: `https://localhost:${port}`, APP_SECRET: "test-secret-that-is-long-enough-for-local-testing",
      ADMIN_USERNAME: "clinic-admin", ADMIN_PASSWORD: "test-admin-password-123",
      TURNSTILE_SITE_KEY: "test-site-key", TURNSTILE_SECRET_KEY: "test-secret-key",
      TURNSTILE_EXPECTED_HOSTNAME: "localhost", MAIL_HOST: "127.0.0.1", MAIL_PORT: "1025",
      MAIL_USERNAME: "test", MAIL_PASSWORD: "test", MAIL_FROM: "no-reply@example.test",
      DATABASE_PATH: join(folder, "test.sqlite"), CLINIC_CONFIG_PATH: join(folder, "clinic.json"), NEXT_TELEMETRY_DISABLED: "1",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  const collectLogs = (chunk: Buffer) => { serverLogs += chunk.toString(); };
  child.once("error", (error) => { serverLogs += `${error.message}\n`; });
  child.stdout?.on("data", collectLogs);
  child.stderr?.on("data", collectLogs);
  let ready = false;
  for (let attempt = 0; attempt < 80 && !ready && child.exitCode === null; attempt += 1) {
    try {
      ready = (await fetch(baseUrl)).ok;
    } catch {
      await delay(250);
    }
  }
  assert.ok(ready, `Next.js server did not start. ${serverLogs}`);
  server.baseUrl = baseUrl;
});

after(async () => {
  if (child && child.exitCode === null) {
    child.kill("SIGTERM");
    await once(child, "exit");
  }
  rmSync(folder, { recursive: true, force: true });
});
