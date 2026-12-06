import { locales } from "../i18n/locales";
import type { LocalizedText } from "../i18n/locales";
import type { ClinicConfig, ClinicContact, ClinicDoctor, ClinicPhone } from "../shared";

type Fields = Record<string, unknown>;

const doctorIdPattern = /^[a-z0-9-]{1,40}$/;
const telPattern = /^\+?[0-9]{3,20}$/;

function fieldsOf(value: unknown, where: string, allowed: string[]): Fields {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error(`Clinic configuration: ${where} must be an object.`);
  }
  const unknown = Object.keys(value).filter((key) => !allowed.includes(key));
  if (unknown.length > 0) throw new Error(`Clinic configuration: ${where} has unknown fields.`);
  return value as Fields;
}

function text(value: unknown, where: string, max: number, optional = false): string {
  const result = typeof value === "string" ? value.trim() : "";
  if ((!optional && !result) || (value !== undefined && typeof value !== "string") || result.length > max) {
    throw new Error(`Clinic configuration: ${where} must be text of at most ${max} characters.`);
  }
  return result;
}

function list(value: unknown, where: string, min: number, max: number): unknown[] {
  if (!Array.isArray(value) || value.length < min || value.length > max) {
    throw new Error(`Clinic configuration: ${where} must list ${min} to ${max} items.`);
  }
  return value;
}

// Either one text for every language, or { "ro": ..., "en": ..., "hu": ... } where
// a missing English or Hungarian text falls back to the Romanian one.
function localizedText(value: unknown, where: string, max: number): LocalizedText {
  let result: LocalizedText;
  if (typeof value === "object" && value !== null) {
    const fields = fieldsOf(value, where, [...locales]);
    const ro = text(fields.ro, `${where}.ro`, max, true);
    result = { ro, en: text(fields.en, `${where}.en`, max, true) || ro, hu: text(fields.hu, `${where}.hu`, max, true) || ro };
  } else {
    const shared = text(value, where, max, true);
    result = { ro: shared, en: shared, hu: shared };
  }
  return result;
}

function parseDoctor(value: unknown, index: number): ClinicDoctor {
  const fields = fieldsOf(value, `doctors[${index}]`, ["id", "name", "role"]);
  const id = text(fields.id, `doctors[${index}].id`, 40);
  if (!doctorIdPattern.test(id)) {
    throw new Error(`Clinic configuration: doctors[${index}].id may use only a-z, 0-9, and hyphens.`);
  }
  return { id, name: text(fields.name, `doctors[${index}].name`, 120), role: localizedText(fields.role, `doctors[${index}].role`, 200) };
}

function parsePhone(value: unknown, index: number): ClinicPhone {
  const fields = fieldsOf(value, `contact.phones[${index}]`, ["display", "tel"]);
  const tel = text(fields.tel, `contact.phones[${index}].tel`, 21);
  if (!telPattern.test(tel)) throw new Error(`Clinic configuration: contact.phones[${index}].tel must be digits with an optional +.`);
  return { display: text(fields.display, `contact.phones[${index}].display`, 40), tel };
}

function parseContact(value: unknown): ClinicContact {
  const fields = fieldsOf(value, "contact", ["address", "mapUrl", "phones"]);
  const address = list(fields.address, "contact.address", 1, 4).map((line, index) => text(line, `contact.address[${index}]`, 120));
  const mapUrl = text(fields.mapUrl, "contact.mapUrl", 500, true);
  if (mapUrl && !mapUrl.startsWith("https://")) throw new Error("Clinic configuration: contact.mapUrl must be an https:// link.");
  const phones = list(fields.phones, "contact.phones", 1, 4).map(parsePhone);
  return { address, mapUrl, phones };
}

export function parseClinicConfig(value: unknown): ClinicConfig {
  const fields = fieldsOf(value, "the file", ["doctors", "defaultDoctorId", "contact"]);
  const doctors = list(fields.doctors, "doctors", 1, 20).map(parseDoctor);
  if (new Set(doctors.map((doctor) => doctor.id)).size !== doctors.length) {
    throw new Error("Clinic configuration: doctor ids must be unique.");
  }
  const defaultDoctorId = text(fields.defaultDoctorId, "defaultDoctorId", 40);
  if (!doctors.some((doctor) => doctor.id === defaultDoctorId)) {
    throw new Error("Clinic configuration: defaultDoctorId must match one of the doctors.");
  }
  return { doctors, defaultDoctorId, contact: parseContact(fields.contact) };
}
