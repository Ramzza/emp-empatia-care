import type { Metadata } from "next";
import { BookingForm } from "../../components/booking-form";
import { PortalHeader } from "../../components/portal-header";
import { pageMessages } from "../../lib/server/page-locale";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await pageMessages()).portal.meta.book };
}

export default async function BookingPage() {
  const t = (await pageMessages()).portal.book;
  return (
    <>
      <PortalHeader />
      <main className="mx-auto max-w-4xl px-5 py-12 sm:py-16">
        <p className="text-[10px] font-bold tracking-[.17em] text-muted">{t.eyebrow}</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">{t.title}</h1>
        <p className="mt-2 text-sm text-muted">{t.intro}</p>
        <BookingForm />
      </main>
    </>
  );
}
