import type { Metadata } from "next";
import { connection } from "next/server";
import { FaqList } from "../../components/faq-list";
import { PortalHeader } from "../../components/portal-header";
import { SiteFooter } from "../../components/site-footer";
import { readFaqs } from "../../lib/server/faq-store";
import { pageLocale, pageMessages } from "../../lib/server/page-locale";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await pageMessages()).portal.meta.faq };
}

export default async function FaqPage() {
  await connection();
  const faqs = readFaqs();
  const locale = await pageLocale();
  const t = (await pageMessages()).portal.faq;
  return (
    <>
      <PortalHeader />
      <main className="mx-auto max-w-4xl px-5 py-12 sm:py-16">
        <p className="text-[10px] font-bold tracking-[.17em] text-muted">{t.eyebrow}</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">{t.title}</h1>
        <p className="mt-2 text-sm text-muted">{t.intro}</p>
        <FaqList faqs={faqs} locale={locale} empty={t.empty} />
      </main>
      <SiteFooter />
    </>
  );
}
