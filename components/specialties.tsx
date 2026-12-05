import { pageMessages } from "../lib/server/page-locale";

export async function Specialties() {
  const t = (await pageMessages()).site.specialties;
  return (
    <section className="bg-white px-6 py-20 lg:px-[9vw] lg:py-28" id="specialitati">
      <p className="text-[10px] font-bold tracking-[.17em] text-muted"><span className="text-accent">01</span> &nbsp; {t.eyebrow}</p>
      <div className="mt-9 grid gap-8 lg:grid-cols-[1fr_.55fr] lg:items-end">
        <h2 className="text-4xl leading-tight tracking-[-.04em] sm:text-5xl">{t.title[0]}<br /><span className="text-accent">{t.title[1]}</span></h2>
        <div><p className="text-sm leading-7 text-muted">{t.intro}</p><a className="mt-4 inline-block border-b border-accent pb-1 text-xs font-semibold" href="#contact">{t.visit}</a></div>
      </div>
      <div className="mt-12 grid gap-4 md:grid-cols-2">
        <article className="border border-ink/10 bg-paper p-7"><p className="text-[9px] tracking-widest text-muted">{t.family.label}</p><span className="mt-5 block text-2xl text-accent">✳</span><h3 className="mt-3 text-xl font-semibold">{t.family.title}</h3><p className="mt-2 text-xs leading-6 text-muted">{t.family.text}</p></article>
        <article className="border border-ink/10 bg-tint p-7"><p className="text-[9px] tracking-widest text-muted">{t.work.label}</p><span className="mt-5 block text-2xl text-[#c79b69]">✳</span><h3 className="mt-3 text-xl font-semibold">{t.work.title}</h3><p className="mt-2 text-xs leading-6 text-muted">{t.work.text}</p></article>
      </div>
    </section>
  );
}
