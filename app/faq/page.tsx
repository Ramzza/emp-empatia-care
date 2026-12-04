import type { Metadata } from "next";
import { connection } from "next/server";
import { FaqList } from "../../components/faq-list";
import { PortalHeader } from "../../components/portal-header";
import { SiteFooter } from "../../components/site-footer";
import { readFaqs } from "../../lib/server/faq-store";

export const metadata: Metadata = { title: "Întrebări frecvente — Empatia" };

export default async function FaqPage() {
  await connection();
  const faqs = readFaqs();
  return (
    <>
      <PortalHeader />
      <main className="mx-auto max-w-4xl px-5 py-12 sm:py-16">
        <p className="text-[10px] font-bold tracking-[.17em] text-muted">ÎNTREBĂRI FRECVENTE</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">Răspunsuri pentru sănătatea ta.</h1>
        <p className="mt-2 text-sm text-muted">
          Informații generale, care nu înlocuiesc consultația medicală. În caz de urgență, sună la 112.
        </p>
        <FaqList faqs={faqs} />
      </main>
      <SiteFooter />
    </>
  );
}
