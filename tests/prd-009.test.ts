import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import Database from "better-sqlite3";
import { clinicConfig } from "../lib/server/clinic-config";
import { parseClinicConfig } from "../lib/server/clinic-validation";
import { assertProductionConfig } from "../lib/server/config";
import { initializeDatabase } from "../lib/server/database/schema";
import { testClinic } from "./helpers";

const withChanges = (changes: Record<string, unknown>) => ({ ...structuredClone(testClinic), ...changes });

test("PRD-009: clinic details come from a validated configuration file", () => {
  assert.deepEqual(clinicConfig().doctors.map((doctor) => doctor.name), ["Dr. Test Alfa", "Dr. Test Beta"]);
  assert.deepEqual(parseClinicConfig(testClinic).contact.phones, testClinic.contact.phones);
  const doctor = testClinic.doctors[0];
  const invalid = [
    withChanges({ doctors: [] }),
    withChanges({ doctors: [doctor, doctor], defaultDoctorId: "alpha" }),
    withChanges({ doctors: [{ ...doctor, id: "Dr Alfa" }], defaultDoctorId: "Dr Alfa" }),
    withChanges({ defaultDoctorId: "missing" }),
    withChanges({ contact: { ...testClinic.contact, mapUrl: "javascript:alert(1)" } }),
    withChanges({ contact: { ...testClinic.contact, phones: [{ display: "x", tel: "tel:123" }] } }),
    withChanges({ email: "clinic@example.test" }),
  ];
  for (const config of invalid) assert.throws(() => parseClinicConfig(config), /Clinic configuration/);
});

test("PRD-009: production refuses to start without a clinic configuration file", () => {
  const saved = { ...process.env };
  Object.assign(process.env, {
    NODE_ENV: "production", PUBLIC_ORIGIN: "https://clinic.example.test", APP_SECRET: "x".repeat(32),
    TURNSTILE_SITE_KEY: "site", TURNSTILE_SECRET_KEY: "secret", TURNSTILE_EXPECTED_HOSTNAME: "clinic.example.test",
    MAIL_HOST: "smtp.example.test", MAIL_PORT: "587", MAIL_FROM: "a@example.test", MAIL_USERNAME: "u", MAIL_PASSWORD: "p",
  });
  try {
    assert.doesNotThrow(assertProductionConfig);
    process.env.CLINIC_CONFIG_PATH = join(process.env.CLINIC_CONFIG_PATH || "", "..", "missing.json");
    assert.throws(assertProductionConfig, /Clinic configuration is missing/);
  } finally {
    for (const key of Object.keys(process.env)) if (!(key in saved)) delete process.env[key];
    Object.assign(process.env, saved);
  }
});

test("PRD-009: the database accepts configured doctor ids and resets the old fixed-id schema", () => {
  const legacy = new Database(":memory:");
  legacy.exec(`CREATE TABLE authorized_patients (cnp_hash TEXT PRIMARY KEY);
    CREATE TABLE appointments (id TEXT PRIMARY KEY, cnp_hash TEXT, doctor_id TEXT CHECK (doctor_id IN ('old-a')),
      starts_at TEXT, ends_at TEXT, status TEXT, created_at TEXT);
    INSERT INTO authorized_patients VALUES ('${"a".repeat(64)}');`);
  initializeDatabase(legacy);
  assert.deepEqual(legacy.prepare("SELECT * FROM authorized_patients").all(), []);
  legacy.prepare("INSERT INTO authorized_patients VALUES (?)").run("b".repeat(64));
  const insert = legacy.prepare("INSERT INTO appointments VALUES (?, ?, ?, 't', 't', 'active', 't')");
  assert.doesNotThrow(() => insert.run("c".repeat(64), "b".repeat(64), "beta"));
  assert.throws(() => insert.run("d".repeat(64), "b".repeat(64), "Dr Beta"), /CHECK constraint/);
  legacy.close();
});

test("PRD-009: source code holds no doctor names or clinic phone numbers", () => {
  const files = (directory: string): string[] => readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? files(path) : /\.tsx?$/.test(entry.name) ? [path] : [];
  });
  for (const path of ["app", "components", "lib"].flatMap(files)) {
    const source = readFileSync(path, "utf8");
    assert.doesNotMatch(source, /["'>]Dr\. [A-ZĂÂÎȘȚ]|tel:\+?\d/, path);
  }
});
