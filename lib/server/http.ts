import type { ServerErrorKey } from "../i18n/server-messages";
import type { JsonObject } from "./types";

// Carries a message key; errorResponse() translates it for the request's language.
export class HttpError extends Error {
  constructor(readonly key: ServerErrorKey, readonly status: number) {
    super(key);
  }
}

export function json(status: number, data: unknown, extraHeaders?: HeadersInit): Response {
  const headers = new Headers(extraHeaders);
  headers.set("Content-Type", "application/json; charset=utf-8");
  headers.set("Cache-Control", "no-store");
  headers.set("X-Content-Type-Options", "nosniff");
  return new Response(JSON.stringify(data), { status, headers });
}

export async function readText(request: Request, maxBytes: number): Promise<string> {
  const chunks: Uint8Array[] = [];
  let size = 0;
  if (request.body) {
    const reader = request.body.getReader();
    let complete = false;
    while (!complete) {
      const part = await reader.read();
      complete = part.done;
      if (part.value) {
        size += part.value.byteLength;
        if (size > maxBytes) {
          await reader.cancel();
          throw new HttpError("bodyTooLarge", 413);
        }
        chunks.push(part.value);
      }
    }
  }
  return Buffer.concat(chunks).toString("utf8");
}

export async function readJson(request: Request, maxBytes = 16_384): Promise<JsonObject> {
  const text = await readText(request, maxBytes);
  let value: unknown;
  try {
    value = JSON.parse(text || "{}");
  } catch {
    throw new HttpError("invalidJson", 400);
  }
  if (!isJsonObject(value)) {
    throw new HttpError("invalidJson", 400);
  }
  return value;
}

function isJsonObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
