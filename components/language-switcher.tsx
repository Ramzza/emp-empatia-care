"use client";

import { usePathname, useRouter } from "next/navigation";
import { useRef, useTransition } from "react";
import type { FormEvent } from "react";
import { api } from "../lib/client/api";
import { useLocale, useMessages } from "../lib/client/i18n";
import { localeNames, locales } from "../lib/i18n/locales";
import { Flag } from "./flag";

// Without JavaScript the form posts and is redirected back. With it, the choice is
// saved in the background and the page re-renders in place, keeping typed form input.
export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const locale = useLocale();
  const t = useMessages().portal;
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const nativeSubmit = useRef(false);

  function choose(event: FormEvent<HTMLFormElement>) {
    const button = (event.nativeEvent as SubmitEvent).submitter;
    if (nativeSubmit.current || !(button instanceof HTMLButtonElement)) return;
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    startTransition(async () => {
      try {
        await api("/api/locale", { method: "POST", body: JSON.stringify({ lang: button.value }) });
        router.refresh();
      } catch {
        nativeSubmit.current = true;
        form.requestSubmit(button);
      }
    });
  }

  return (
    <form className={`flex items-center ${className}`} action="/api/locale" method="post" onSubmit={choose}>
      <input type="hidden" name="next" value={pathname} />
      <div className="flex items-center rounded border border-ink/10 p-0.5 text-[11px] font-semibold tracking-wide" role="group" aria-label={t.languageLabel} aria-busy={pending}>
        {locales.map((code) => (
          <button
            aria-label={localeNames[code]}
            aria-pressed={code === locale}
            className={`inline-flex min-h-8 items-center gap-1.5 rounded px-2 ${code === locale ? "bg-tint text-clinic" : "text-muted hover:text-ink"}`}
            key={code}
            lang={code}
            name="lang"
            title={localeNames[code]}
            type="submit"
            value={code}
          ><Flag locale={code} />{code.toUpperCase()}</button>
        ))}
      </div>
    </form>
  );
}
