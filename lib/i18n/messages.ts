import { admin as enAdmin } from "./en/admin";
import { portal as enPortal } from "./en/portal";
import { site as enSite } from "./en/site";
import { admin as huAdmin } from "./hu/admin";
import { portal as huPortal } from "./hu/portal";
import { site as huSite } from "./hu/site";
import type { Locale } from "./locales";
import { admin as roAdmin } from "./ro/admin";
import { portal as roPortal } from "./ro/portal";
import { site as roSite } from "./ro/site";

// Page text for every locale; small enough to ship whole to client components.
export const messages = {
  ro: { site: roSite, portal: roPortal, admin: roAdmin },
  en: { site: enSite, portal: enPortal, admin: enAdmin },
  hu: { site: huSite, portal: huPortal, admin: huAdmin },
} satisfies Record<Locale, unknown>;

export type Messages = (typeof messages)[Locale];
