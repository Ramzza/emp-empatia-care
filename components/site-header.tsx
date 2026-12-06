import Link from "next/link";
import { pageMessages } from "../lib/server/page-locale";
import type { ClinicPhone } from "../lib/shared";
import { Brand } from "./brand";
import { LanguageSwitcher } from "./language-switcher";

export async function SiteHeader({ phone }: { phone: ClinicPhone | undefined }) {
  const t = (await pageMessages()).site;
  const links = [
    [t.nav.about, "#despre"],
    [t.nav.specialties, "#specialitati"],
    [t.nav.team, "#echipa"],
    [t.nav.faq, "/faq"],
    [t.nav.contact, "#contact"],
  ] as const;
  return (
    <header className="flex min-h-[82px] flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-ink/10 px-6 py-4 lg:px-[6vw]">
      <Brand />
      <nav className="hidden gap-8 text-xs text-muted xl:flex" aria-label={t.navLabel}>
        {links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
      </nav>
      <div className="flex items-center gap-3 sm:gap-6">
        {phone && <a className="hidden text-xs text-muted md:inline" href={`tel:${phone.tel}`}>{phone.display}</a>}
        <LanguageSwitcher />
        <Link className="rounded bg-clinic px-4 py-3 text-xs font-semibold text-white hover:bg-clinic-dark" href="/book">
          {t.bookCta} <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </header>
  );
}
