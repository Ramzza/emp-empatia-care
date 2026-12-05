import Link from "next/link";
import { pageMessages } from "../lib/server/page-locale";

export async function Hero() {
  const t = (await pageMessages()).site.hero;
  return (
    <section className="grid gap-10 px-6 py-14 lg:grid-cols-2 lg:items-center lg:px-[9vw] lg:py-16" id="despre">
      <div className="min-w-0">
        <p className="text-[10px] font-bold tracking-[.18em] text-muted">✳ &nbsp; {t.eyebrow}</p>
        <h1 className="mt-7 text-[2.5rem] leading-[1.08] tracking-[-.055em] break-words min-[360px]:text-5xl sm:text-7xl">{t.title[0]}<br />{t.title[1]}<span className="text-accent">{t.title[2]}</span></h1>
        <p className="mt-6 max-w-md text-sm leading-7 text-muted">{t.intro}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link className="rounded bg-clinic px-5 py-4 text-xs font-semibold text-white hover:bg-clinic-dark" href="/book">{t.book}</Link>
          <Link className="rounded border border-ink/10 bg-white px-5 py-4 text-xs font-semibold" href="#echipa">{t.team}</Link>
        </div>
        <p className="mt-12 text-xs text-muted">✳ &nbsp; {t.tagline}</p>
      </div>
      <div className="relative mx-auto grid aspect-[1.12] w-full max-w-lg place-items-center overflow-hidden rounded-t-[48%] bg-tint">
        <div className="absolute size-[72%] rounded-full border border-clinic/20" />
        <div className="absolute size-[55%] rounded-full border border-clinic/20" />
        <div className="relative grid size-48 place-items-center rounded-full bg-[#d65b62] text-8xl text-[#fbe3d9] shadow-[0_-35px_0_-18px_#b3262e,35px_0_0_-18px_#c43c44,0_35px_0_-18px_#a3222a,-35px_0_0_-18px_#e07d82]">✳</div>
        <span className="absolute bottom-[12%] right-[8%] bg-white/80 px-4 py-3 text-xs leading-5">{t.badge[0]}<br />{t.badge[1]}</span>
        <span className="absolute left-[12%] top-[14%] text-[9px] leading-5 tracking-[.16em] text-muted">{t.since[0]}<br />{t.since[1]}</span>
      </div>
      <div className="col-span-full flex flex-wrap justify-between gap-x-6 gap-y-2 border-t border-ink/10 pt-5 text-[10px] tracking-widest text-muted">
        <span>01 — 03 &nbsp; ─── &nbsp; {t.section}</span><Link href="#specialitati">{t.more}</Link>
      </div>
    </section>
  );
}
