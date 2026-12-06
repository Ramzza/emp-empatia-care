import Link from "next/link";
import { pageMessages } from "../lib/server/page-locale";
import { Brand } from "./brand";
import { LanguageSwitcher } from "./language-switcher";

export async function PortalHeader() {
  const t = (await pageMessages()).portal;
  return (
    <header className="flex min-h-20 flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-ink/10 bg-white px-6 py-4 lg:px-[7vw]">
      <Brand />
      <div className="flex items-center gap-4 sm:gap-6">
        <Link className="text-xs text-muted underline underline-offset-4" href="/">{t.back}</Link>
        <LanguageSwitcher />
      </div>
    </header>
  );
}
