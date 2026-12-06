import { randomBytes } from "node:crypto";
import { clinicConfig } from "./clinic-config";
import { appointmentEmail, sendConfirmationEmail } from "./email";
import { apiError, requestLocale } from "./i18n";
import { json } from "./http";
import { availableSlots, completeExpiredAppointments } from "./schedule";
import { verifyTurnstile } from "./security/turnstile";
import type { BookingInput } from "./types";
import {
  activateAppointment, patientHasActiveAppointment, patientIsAuthorized,
  removePendingAppointment, reserveAppointment,
} from "./booking-store";

export async function createBooking(input: BookingInput, request: Request): Promise<Response> {
  let response: Response;
  const doctor = clinicConfig().doctors.find((candidate) => candidate.id === input.doctorId);
  if (!doctor) {
    response = apiError(request, 400, "invalidClinician");
  } else {
    const now = new Date().toISOString();
    completeExpiredAppointments(now);
    if (!patientIsAuthorized(input.cnpHash)) {
      response = apiError(request, 403, "cnpNotRegistered");
    } else if (patientHasActiveAppointment(input.cnpHash)) {
      response = apiError(request, 409, "activeAppointment");
    } else if (!(await verifyTurnstile(input.turnstileToken, request))) {
      response = apiError(request, 400, "securityCheck");
    } else if (!availableSlots(input.doctorId, input.startsAt.slice(0, 10)).includes(input.startsAt)) {
      response = apiError(request, 409, "slotUnavailable");
    } else {
      response = await reserveAndNotify(input, doctor.name, request);
    }
  }
  return response;
}

async function reserveAndNotify(input: BookingInput, doctorName: string, request: Request): Promise<Response> {
  const id = reserveAppointment(input);
  let response: Response;
  if (!id) {
    response = apiError(request, 409, "slotTaken");
  } else {
    let sent = false;
    try {
      await sendConfirmationEmail(appointmentEmail(input.email, id, doctorName, input.startsAt, requestLocale(request)));
      sent = true;
    } catch {
      removePendingAppointment(id);
      console.error("Appointment confirmation delivery failed.");
    }
    if (sent) {
      activateAppointment(id);
      response = json(201, { ok: true, id });
    } else {
      response = apiError(request, 503, "emailFailed");
    }
  }
  return response;
}
