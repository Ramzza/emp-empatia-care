import { isLocale, localeCookie } from "../i18n/locales";
import { json, readJson, readText } from "./http";
import { apiError } from "./i18n";
import { validateWrite } from "./security/request";

const oneYear = 365 * 24 * 60 * 60;

// A same-site path only: no scheme, host, protocol-relative "//", backslash, or
// whitespace/control characters (browsers drop tabs and newlines, so "/\t/x" means "//x").
function localPath(value: unknown): string {
  return typeof value === "string" && value.length <= 512 &&
    /^\/(?![/\\])[^\x00-\x20\x7f\\]*$/.test(value) ? value : "/";
}

// The language switcher posts here. A plain form post (no JavaScript) is redirected
// back to the page it came from; the JSON post from the enhanced switcher gets JSON.
export async function setLocale(request: Request): Promise<Response> {
  const form = (request.headers.get("content-type") || "").startsWith("application/x-www-form-urlencoded");
  let response: Response;
  if (!validateWrite(request)) {
    response = apiError(request, 403, "originNotAllowed");
  } else {
    const body = form ? Object.fromEntries(new URLSearchParams(await readText(request, 1024))) : await readJson(request, 1024);
    const lang = body.lang;
    if (!isLocale(lang)) {
      response = apiError(request, 400, "invalidLocale");
    } else {
      const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
      const cookie = `${localeCookie}=${lang}; Path=/; Max-Age=${oneYear}; SameSite=Lax; HttpOnly${secure}`;
      response = form
        ? new Response(null, { status: 303, headers: { Location: localPath(body.next), "Set-Cookie": cookie, "Cache-Control": "no-store" } })
        : json(200, { locale: lang }, { "Set-Cookie": cookie });
    }
  }
  return response;
}
