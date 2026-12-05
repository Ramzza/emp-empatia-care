import { assertProductionConfig } from "./config";
import { getAdminAppointments, getAdminSession, loginAdmin, logoutAdmin } from "./admin-api";
import { cancelAppointment } from "./appointment-api";
import { postBooking } from "./booking-api";
import { errorResponse } from "./api-error";
import { getFaqs, putFaqs } from "./faq-api";
import { apiError } from "./i18n";
import { registerPatient } from "./patient-api";
import { setLocale } from "./locale-api";
import { getAvailability, getDoctors, getPublicConfig } from "./public-api";

export async function handleApiRequest(request: Request): Promise<Response> {
  let response: Response;
  try {
    assertProductionConfig();
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;
    if (method === "GET" && path === "/api/config") response = getPublicConfig();
    else if (method === "GET" && path === "/api/doctors") response = getDoctors();
    else if (method === "GET" && path === "/api/availability") response = getAvailability(request);
    else if (method === "GET" && path === "/api/faq") response = getFaqs();
    else if (method === "PUT" && path === "/api/admin/faq") response = await putFaqs(request);
    else if (method === "GET" && path === "/api/admin/session") response = getAdminSession(request);
    else if (method === "GET" && path === "/api/appointments") response = getAdminAppointments(request);
    else if (method === "POST" && path === "/api/admin/login") response = await loginAdmin(request);
    else if (method === "POST" && path === "/api/admin/logout") response = logoutAdmin(request);
    else if (method === "POST" && path === "/api/admin/patients") response = await registerPatient(request);
    else if (method === "POST" && path === "/api/appointments") response = await postBooking(request);
    else if (method === "POST" && path === "/api/locale") response = await setLocale(request);
    else {
      const cancelMatch = path.match(/^\/api\/appointments\/([0-9a-f]{64})\/cancel$/);
      response = method === "POST" && cancelMatch
        ? cancelAppointment(request, cancelMatch[1] || "")
        : apiError(request, 404, "notFound");
    }
  } catch (error) {
    response = errorResponse(request, error);
  }
  return response;
}
