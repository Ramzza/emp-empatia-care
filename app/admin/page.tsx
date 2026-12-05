import type { Metadata } from "next";
import { AdminPortal } from "../../components/admin-portal";
import { PortalHeader } from "../../components/portal-header";
import { pageMessages } from "../../lib/server/page-locale";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await pageMessages()).portal.meta.admin, robots: { index: false, follow: false } };
}

export default async function AdminPage() {
  const t = (await pageMessages()).admin;
  return (
    <>
      <PortalHeader />
      <main className="mx-auto max-w-4xl px-5 py-12 sm:py-16">
        <p className="text-[10px] font-bold tracking-[.17em] text-muted">{t.eyebrow}</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">{t.title}</h1>
        <p className="mt-2 text-sm text-muted">{t.intro}</p>
        <AdminPortal />
      </main>
    </>
  );
}
