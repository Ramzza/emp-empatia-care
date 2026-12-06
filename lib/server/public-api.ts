import { clinicConfig } from "./clinic-config";
import { apiError } from "./i18n";
import { json } from "./http";
import { availableSlots, parseDate } from "./schedule";

export function getPublicConfig(): Response {
  return json(200, { turnstileSiteKey: process.env.TURNSTILE_SITE_KEY || "" });
}

export function getDoctors(): Response {
  const { doctors, defaultDoctorId } = clinicConfig();
  return json(200, { doctors: doctors.map(({ id, name }) => ({ id, name })), defaultDoctorId });
}

export function getAvailability(request: Request): Response {
  const url = new URL(request.url);
  const doctorId = url.searchParams.get("doctorId") || "";
  const date = url.searchParams.get("date") || "";
  let response: Response;
  if (!clinicConfig().doctors.some((doctor) => doctor.id === doctorId)) {
    response = apiError(request, 400, "invalidClinician");
  } else if (!parseDate(date)) {
    response = apiError(request, 400, "invalidDate");
  } else {
    response = json(200, { slots: availableSlots(doctorId, date) });
  }
  return response;
}
