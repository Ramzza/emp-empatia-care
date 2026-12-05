import { localeCookie, parseLocale } from "../i18n/locales";
import type { Locale } from "../i18n/locales";
import { serverMessages } from "../i18n/server-messages";
import type { ServerErrorKey, ServerMessages } from "../i18n/server-messages";
import { json } from "./http";
import { requestCookie } from "./security/request";

// API responses and emails follow the visitor's language cookie, like the pages do.
export function requestLocale(request: Request): Locale {
  return parseLocale(requestCookie(request, localeCookie));
}

export function requestMessages(request: Request): ServerMessages {
  return serverMessages[requestLocale(request)];
}

export function apiError(request: Request, status: number, key: ServerErrorKey): Response {
  return json(status, { error: requestMessages(request).errors[key] });
}
