import { clinicConfig } from "./clinic-config";
import { json } from "./http";
import { availableSlots, parseDate } from "./schedule";

export function getPublicConfig(): Response {
  return json(200, { turnstileSiteKey: process.env.TURNSTILE_SITE_KEY || "" });
}

export function getDoctors(): Response {
  const { doctors, defaultDoctorId } = clinicConfig();
  return json(200, { doctors: doctors.map(({ id, name }) => ({ id, name })), defaultDoctorId });
}

export function getAvailability(url: URL): Response {
  const doctorId = url.searchParams.get("doctorId") || "";
  const date = url.searchParams.get("date") || "";
  let response: Response;
  if (!clinicConfig().doctors.some((doctor) => doctor.id === doctorId)) {
    response = json(400, { error: "Choose a valid clinician." });
  } else if (!parseDate(date)) {
    response = json(400, { error: "Choose a valid appointment date." });
  } else {
    response = json(200, { slots: availableSlots(doctorId, date) });
  }
  return response;
}
