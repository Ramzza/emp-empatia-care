import { apiError } from "./i18n";
import { readJson } from "./http";
import { rateLimit } from "./security/rate-limit";
import { validateWrite } from "./security/request";
import { createBooking } from "./booking-flow";
import { validateBookingBody } from "./booking-validation";

export async function postBooking(request: Request): Promise<Response> {
  let response: Response;
  if (!validateWrite(request)) {
    response = apiError(request, 403, "originNotAllowed");
  } else if (!rateLimit(request, "booking", 12, 60 * 60 * 1000)) {
    response = apiError(request, 429, "tooManyBookings");
  } else {
    const validation = validateBookingBody(await readJson(request), request);
    response = "response" in validation
      ? validation.response
      : await createBooking(validation.input, request);
  }
  return response;
}
