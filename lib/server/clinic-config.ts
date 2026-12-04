import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { ClinicConfig } from "../shared";
import { parseClinicConfig } from "./clinic-validation";

// Doctor names and contact details are deployment data, not source code: they
// come from a gitignored clinic.json so the public repository holds none of them.
let cached: { path: string; config: ClinicConfig } | undefined;

export function clinicConfigPath(): string {
  const configured = process.env.CLINIC_CONFIG_PATH?.trim();
  const path = resolve(configured || "clinic.json");
  if (!configured && !existsSync(path) && process.env.NODE_ENV !== "production") {
    return resolve("clinic.example.json");
  }
  return path;
}

export function clinicConfig(): ClinicConfig {
  const path = clinicConfigPath();
  if (cached?.path !== path) {
    let raw: unknown;
    try {
      raw = JSON.parse(readFileSync(path, "utf8"));
    } catch {
      throw new Error("Clinic configuration is missing or is not valid JSON. Set CLINIC_CONFIG_PATH or create clinic.json.");
    }
    cached = { path, config: parseClinicConfig(raw) };
  }
  return cached.config;
}
