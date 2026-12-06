import type { ReactNode } from "react";
import type { Locale } from "../lib/i18n/locales";

// Inline SVG flags: emoji flags render as plain letters on Windows. English uses the
// United Kingdom's flag to match the en-GB date and number formats.
const flags: Record<Locale, ReactNode> = {
  ro: (
    <svg viewBox="0 0 3 2" preserveAspectRatio="none">
      <rect width="1" height="2" fill="#002b7f" />
      <rect x="1" width="1" height="2" fill="#fcd116" />
      <rect x="2" width="1" height="2" fill="#ce1126" />
    </svg>
  ),
  en: (
    <svg viewBox="0 0 60 30" preserveAspectRatio="none">
      <rect width="60" height="30" fill="#012169" />
      <path d="M0,0 60,30 M60,0 0,30" stroke="#fff" strokeWidth="6" />
      <path d="M0,0 60,30 M60,0 0,30" stroke="#c8102e" strokeWidth="2" />
      <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
      <path d="M30,0 v30 M0,15 h60" stroke="#c8102e" strokeWidth="6" />
    </svg>
  ),
  hu: (
    <svg viewBox="0 0 3 3" preserveAspectRatio="none">
      <rect width="3" height="1" fill="#ce2939" />
      <rect y="1" width="3" height="1" fill="#fff" />
      <rect y="2" width="3" height="1" fill="#477050" />
    </svg>
  ),
};

// Decorative: the surrounding control or heading names the language.
export function Flag({ locale }: { locale: Locale }) {
  return (
    <span aria-hidden="true" className="inline-flex h-3 w-[18px] shrink-0 overflow-hidden rounded-[2px] ring-1 ring-ink/15 [&>svg]:h-full [&>svg]:w-full" data-flag={locale}>
      {flags[locale]}
    </span>
  );
}
