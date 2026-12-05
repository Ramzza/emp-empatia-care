import type { Metadata } from "next";
import { CancellationForm } from "../../../components/cancellation-form";
import { PortalHeader } from "../../../components/portal-header";
import { pageMessages } from "../../../lib/server/page-locale";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await pageMessages()).portal.meta.cancel };
}

export default async function CancelPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = (await pageMessages()).portal.cancel;
  return (
    <>
      <PortalHeader />
      <main className="mx-auto max-w-xl px-5 py-16">
        <p className="text-[10px] font-bold tracking-[.17em] text-muted">{t.eyebrow}</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">{t.title}</h1>
        <p className="mt-3 text-sm leading-6 text-muted">{t.intro}</p>
        <CancellationForm appointmentId={id} />
      </main>
    </>
  );
}
