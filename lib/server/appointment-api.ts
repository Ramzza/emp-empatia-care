import { getDatabase } from "./database";
import { apiError } from "./i18n";
import { json } from "./http";
import { validateWrite } from "./security/request";

export function cancelAppointment(request: Request, appointmentId: string): Response {
  let response: Response;
  if (!validateWrite(request)) {
    response = apiError(request, 403, "originNotAllowed");
  } else if (!/^[0-9a-f]{64}$/.test(appointmentId)) {
    response = apiError(request, 404, "notCancellable");
  } else {
    const result = getDatabase().prepare(`
      UPDATE appointments SET status = 'cancelled'
      WHERE id = ? AND status = 'active' AND starts_at > ?
    `).run(appointmentId, new Date().toISOString());
    response = result.changes === 1
      ? json(200, { ok: true })
      : apiError(request, 404, "notCancellable");
  }
  return response;
}
