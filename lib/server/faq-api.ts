import { parseFaqs, readFaqs, writeFaqs } from "./faq-store";
import { apiError } from "./i18n";
import { json, readJson } from "./http";
import { adminSessionFor } from "./security/admin-session";
import { rateLimit } from "./security/rate-limit";
import { validateWrite } from "./security/request";

export function getFaqs(): Response {
  return json(200, { faqs: readFaqs() });
}

// Replaces the whole FAQ list; the admin editor always sends every entry in order.
export async function putFaqs(request: Request): Promise<Response> {
  const session = adminSessionFor(request);
  let response: Response;
  if (!session) {
    response = apiError(request, 401, "adminRequired");
  } else if (!validateWrite(request, session.csrfToken)) {
    response = apiError(request, 403, "notVerified");
  } else if (!rateLimit(request, "faq-update", 60, 60 * 60 * 1000)) {
    response = apiError(request, 429, "tooManyAttempts");
  } else {
    // Up to 30 entries in three languages of 1,700 characters each, at up to 3 bytes per character.
    const body = await readJson(request, 524_288);
    const keys = Object.keys(body);
    const faqs = parseFaqs(body.faqs);
    if (keys.length !== 1 || keys[0] !== "faqs") {
      response = apiError(request, 400, "unsupportedFields");
    } else if (typeof faqs === "string") {
      response = apiError(request, 400, faqs);
    } else {
      writeFaqs(faqs);
      response = json(200, { faqs });
    }
  }
  return response;
}
