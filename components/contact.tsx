import Link from "next/link";
import type { ClinicContact } from "../lib/shared";

export function Contact({ contact }: { contact: ClinicContact }) {
  return (
    <section className="bg-white px-6 py-20 lg:px-[9vw] lg:py-28" id="contact">
      <p className="text-[10px] font-bold tracking-[.17em] text-muted"><span className="text-accent">03</span> &nbsp; NE GĂSEȘTI AICI</p>
      <div className="mt-9 grid gap-10 md:grid-cols-2">
        <div><h2 className="text-4xl leading-tight tracking-[-.04em] sm:text-5xl">Un cabinet aproape<br /><span className="text-accent">de tine.</span></h2><p className="mt-5 max-w-sm text-sm leading-7 text-muted">Te așteptăm în Târgu Mureș. Pentru informații sau programări telefonice, ne poți suna în timpul programului.</p></div>
        <div className="grid gap-7 sm:grid-cols-2">
          <div><p className="text-[9px] font-bold tracking-widest text-muted">ADRESĂ</p><p className="mt-3 text-xs leading-6 text-muted">{contact.address.map((line, index) => <span className="block" key={index}>{line}</span>)}</p>{contact.mapUrl && <a className="mt-2 inline-block text-xs underline underline-offset-4" href={contact.mapUrl} target="_blank" rel="noreferrer">Deschide harta ↗</a>}</div>
          <div><p className="text-[9px] font-bold tracking-widest text-muted">TELEFON</p><p className="mt-3 text-xs text-muted">{contact.phones.map((phone, index) => <a className="block" key={index} href={`tel:${phone.tel}`}>{phone.display}</a>)}</p></div>
          <div><p className="text-[9px] font-bold tracking-widest text-muted">PROGRAMĂRI ONLINE</p><p className="mt-3 text-xs text-muted">Disponibile pacienților înregistrați.</p><Link className="mt-2 inline-block text-xs underline underline-offset-4" href="/book">Fă o programare ↗</Link></div>
        </div>
      </div>
    </section>
  );
}
