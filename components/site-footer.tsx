import Link from "next/link";
import { pageMessages } from "../lib/server/page-locale";
import { Brand } from "./brand";

export async function SiteFooter() {
  const t = (await pageMessages()).site.footer;
  return (
    <footer className="flex flex-col gap-4 border-t border-ink/10 px-6 py-7 text-xs text-muted sm:flex-row sm:items-center sm:justify-between lg:px-[9vw]">
      <Brand />
      <p>{t.tagline}</p>
      <Link className="underline underline-offset-4" href="/faq">{t.faq}</Link>
      <span>© {new Date().getFullYear()} Centrul Medical Empatia</span>
    </footer>
  );
}
