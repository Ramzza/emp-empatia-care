import { getDatabase } from "./database";
import { apiError } from "./i18n";
import { json, readJson } from "./http";
import { adminSessionFor } from "./security/admin-session";
import { rateLimit } from "./security/rate-limit";
import { validateWrite } from "./security/request";

// Write-only: the response is identical whether the hash is new or already
// registered, so this endpoint cannot be used to test allow-list membership.
export async function registerPatient(request: Request): Promise<Response> {
  const session = adminSessionFor(request);
  let response: Response;
  if (!session) {
    response = apiError(request, 401, "adminRequired");
  } else if (!validateWrite(request, session.csrfToken)) {
    response = apiError(request, 403, "notVerified");
  } else if (!rateLimit(request, "patient-register", 120, 60 * 60 * 1000)) {
    response = apiError(request, 429, "tooManyAttempts");
  } else {
    const body = await readJson(request);
    const keys = Object.keys(body);
    if ("cnp" in body) {
      response = apiError(request, 400, "hashedCnpOnly");
    } else if (keys.length !== 1 || keys[0] !== "cnpHash") {
      response = apiError(request, 400, "unsupportedFields");
    } else if (typeof body.cnpHash !== "string" || !/^[0-9a-f]{64}$/.test(body.cnpHash)) {
      response = apiError(request, 400, "invalidCnp");
    } else {
      getDatabase().prepare("INSERT OR IGNORE INTO authorized_patients (cnp_hash) VALUES (?)").run(body.cnpHash);
      response = json(200, { ok: true });
    }
  }
  return response;
}
