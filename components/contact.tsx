import Link from "next/link";
import { pageMessages } from "../lib/server/page-locale";
import type { ClinicContact } from "../lib/shared";

export async function Contact({ contact }: { contact: ClinicContact }) {
  const t = (await pageMessages()).site.contact;
  const book = (await pageMessages()).site.hero.book;
  return (
    <section className="bg-white px-6 py-20 lg:px-[9vw] lg:py-28" id="contact">
      <p className="text-[10px] font-bold tracking-[.17em] text-muted"><span className="text-accent">03</span> &nbsp; {t.eyebrow}</p>
      <div className="mt-9 grid gap-10 md:grid-cols-2">
        <div><h2 className="text-4xl leading-tight tracking-[-.04em] sm:text-5xl">{t.title[0]}<br /><span className="text-accent">{t.title[1]}</span></h2><p className="mt-5 max-w-sm text-sm leading-7 text-muted">{t.intro}</p></div>
        <div className="grid gap-7 sm:grid-cols-2">
          <div><p className="text-[9px] font-bold tracking-widest text-muted">{t.address}</p><p className="mt-3 text-xs leading-6 text-muted">{contact.address.map((line, index) => <span className="block" key={index}>{line}</span>)}</p>{contact.mapUrl && <a className="mt-2 inline-block text-xs underline underline-offset-4" href={contact.mapUrl} target="_blank" rel="noreferrer">{t.map}</a>}</div>
          <div><p className="text-[9px] font-bold tracking-widest text-muted">{t.phone}</p><p className="mt-3 text-xs text-muted">{contact.phones.map((phone, index) => <a className="block" key={index} href={`tel:${phone.tel}`}>{phone.display}</a>)}</p></div>
          <div><p className="text-[9px] font-bold tracking-widest text-muted">{t.online}</p><p className="mt-3 text-xs text-muted">{t.onlineText}</p><Link className="mt-2 inline-block text-xs underline underline-offset-4" href="/book">{book}</Link></div>
        </div>
      </div>
    </section>
  );
}
