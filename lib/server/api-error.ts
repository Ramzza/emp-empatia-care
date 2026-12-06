import { HttpError } from "./http";
import { apiError } from "./i18n";

export function errorResponse(request: Request, error: unknown): Response {
  let response: Response;
  if (error instanceof HttpError) {
    response = apiError(request, error.status, error.key);
  } else {
    console.error("API request failed.");
    response = apiError(request, 500, "unexpected");
  }
  return response;
}
