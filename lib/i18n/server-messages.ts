import { server as en } from "./en/server";
import { server as hu } from "./hu/server";
import type { Locale } from "./locales";
import { server as ro } from "./ro/server";
import type { ServerMessages } from "./ro/server";

export type { ServerErrorKey, ServerMessages } from "./ro/server";

export const serverMessages: Record<Locale, ServerMessages> = { ro, en, hu };
