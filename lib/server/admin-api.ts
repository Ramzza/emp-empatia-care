import { clinicConfig } from "./clinic-config";
import { newSession } from "./config";
import { getDatabase } from "./database";
import { verifyAdminCredentials } from "./admin-auth";
import { apiError, requestMessages } from "./i18n";
import { json, readJson } from "./http";
import { adminSessionFor, expiredSessionCookie, sessionCookie } from "./security/admin-session";
import { rateLimit } from "./security/rate-limit";
import { validateWrite } from "./security/request";
import type { AppointmentRow } from "./types";
import { completeExpiredAppointments } from "./schedule";

export function getAdminSession(request: Request): Response {
  const session = adminSessionFor(request);
  const data = session ? { admin: true, csrfToken: session.csrfToken } : { admin: false };
  return json(200, data);
}

export async function loginAdmin(request: Request): Promise<Response> {
  let response: Response;
  if (!validateWrite(request)) {
    response = apiError(request, 403, "originNotAllowed");
  } else if (!rateLimit(request, "admin-login", 8, 15 * 60 * 1000)) {
    response = apiError(request, 429, "tooManyAttempts");
  } else {
    const body = await readJson(request);
    const username = typeof body.username === "string" ? body.username.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (!verifyAdminCredentials(username, password)) {
      response = apiError(request, 401, "badCredentials");
    } else {
      response = json(200, { admin: true }, { "Set-Cookie": sessionCookie(newSession()) });
    }
  }
  return response;
}

export function logoutAdmin(request: Request): Response {
  const session = adminSessionFor(request);
  let response: Response;
  if (!session) {
    response = apiError(request, 401, "adminRequired");
  } else if (!validateWrite(request, session.csrfToken)) {
    response = apiError(request, 403, "notVerified");
  } else {
    response = json(200, { ok: true }, { "Set-Cookie": expiredSessionCookie() });
  }
  return response;
}

export function getAdminAppointments(request: Request): Response {
  const session = adminSessionFor(request);
  let response: Response;
  if (!session) {
    response = apiError(request, 401, "adminRequired");
  } else {
    const now = new Date().toISOString();
    completeExpiredAppointments(now);
    const unknownDoctor = requestMessages(request).unknownDoctor;
    const rows = getDatabase().prepare(`
      SELECT id, doctor_id, starts_at, ends_at, status
      FROM appointments
      WHERE status = 'active' AND starts_at >= ?
      ORDER BY starts_at
    `).all(now) as AppointmentRow[];
    const appointments = rows.map((row) => {
      const doctor = clinicConfig().doctors.find((candidate) => candidate.id === row.doctor_id);
      // A doctor removed from clinic.json must not hide their remaining appointments.
      return {
        id: row.id, startsAt: row.starts_at, endsAt: row.ends_at,
        status: row.status, doctorName: doctor?.name || unknownDoctor,
      };
    });
    response = json(200, { appointments });
  }
  return response;
}
