import { apiError } from "./i18n";
import type { BookingInput, JsonObject } from "./types";

const bookingFields = new Set(["cnpHash", "email", "doctorId", "startsAt", "turnstileToken", "website"]);

export type BookingValidation = { input: BookingInput } | { response: Response };

export function validateBookingBody(body: JsonObject, request: Request): BookingValidation {
  let result: BookingValidation;
  if ("cnp" in body) {
    result = { response: apiError(request, 400, "hashedCnpOnly") };
  } else if (Object.keys(body).some((key) => !bookingFields.has(key))) {
    result = { response: apiError(request, 400, "unsupportedFields") };
  } else if (typeof body.website === "string" && body.website.length > 0) {
    result = { response: apiError(request, 403, "notVerified") };
  } else if (typeof body.cnpHash !== "string" || !/^[0-9a-f]{64}$/.test(body.cnpHash)) {
    result = { response: apiError(request, 400, "invalidCnp") };
  } else if (typeof body.email !== "string" || body.email.trim().length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
    result = { response: apiError(request, 400, "invalidEmail") };
  } else if (typeof body.doctorId !== "string" || typeof body.startsAt !== "string") {
    result = { response: apiError(request, 400, "invalidTime") };
  } else {
    result = { input: {
      cnpHash: body.cnpHash,
      email: body.email.trim(),
      doctorId: body.doctorId,
      startsAt: body.startsAt,
      turnstileToken: body.turnstileToken,
    } };
  }
  return result;
}
