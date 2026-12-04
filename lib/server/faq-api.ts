import { parseFaqs, readFaqs, writeFaqs } from "./faq-store";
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
    response = json(401, { error: "Administrator access is required." });
  } else if (!validateWrite(request, session.csrfToken)) {
    response = json(403, { error: "Request could not be verified." });
  } else if (!rateLimit(request, "faq-update", 60, 60 * 60 * 1000)) {
    response = json(429, { error: "Too many attempts. Please try again later." });
  } else {
    const body = await readJson(request, 262_144);
    const keys = Object.keys(body);
    const faqs = parseFaqs(body.faqs);
    if (keys.length !== 1 || keys[0] !== "faqs") {
      response = json(400, { error: "The request contains unsupported fields." });
    } else if (typeof faqs === "string") {
      response = json(400, { error: faqs });
    } else {
      writeFaqs(faqs);
      response = json(200, { faqs });
    }
  }
  return response;
}
