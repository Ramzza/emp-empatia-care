import { getDatabase } from "./database";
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
    response = json(401, { error: "Administrator access is required." });
  } else if (!validateWrite(request, session.csrfToken)) {
    response = json(403, { error: "Request could not be verified." });
  } else if (!rateLimit(request, "patient-register", 120, 60 * 60 * 1000)) {
    response = json(429, { error: "Too many attempts. Please try again later." });
  } else {
    const body = await readJson(request);
    const keys = Object.keys(body);
    if ("cnp" in body) {
      response = json(400, { error: "Send only the hashed CNP." });
    } else if (keys.length !== 1 || keys[0] !== "cnpHash") {
      response = json(400, { error: "The request contains unsupported fields." });
    } else if (typeof body.cnpHash !== "string" || !/^[0-9a-f]{64}$/.test(body.cnpHash)) {
      response = json(400, { error: "Enter a valid CNP." });
    } else {
      getDatabase().prepare("INSERT OR IGNORE INTO authorized_patients (cnp_hash) VALUES (?)").run(body.cnpHash);
      response = json(200, { ok: true });
    }
  }
  return response;
}
