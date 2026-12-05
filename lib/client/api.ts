// Server error messages arrive already translated for the visitor's language.
export class ApiError extends Error {}

export async function api<T>(path: string, options: RequestInit = {}, csrfToken = ""): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (options.body) headers.set("Content-Type", "application/json");
  if (csrfToken && options.method && options.method !== "GET") {
    headers.set("X-CSRF-Token", csrfToken);
  }
  const response = await fetch(path, { ...options, headers, credentials: "same-origin" });
  let result: unknown = null;
  try {
    result = await response.json();
  } catch {
    // A proxy error page is not JSON; fall through to the caller's generic message.
  }
  if (!response.ok) {
    const message = typeof result === "object" && result !== null &&
      "error" in result && typeof result.error === "string" ? result.error : "";
    throw new ApiError(message);
  }
  return result as T;
}

// Shows the server's message, or the localized fallback for network and unexpected errors.
export function errorText(error: unknown, fallback: string): string {
  return error instanceof ApiError && error.message ? error.message : fallback;
}
