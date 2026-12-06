import { pageLocale, pageMessages } from "../lib/server/page-locale";
import type { ClinicDoctor, ClinicPhone } from "../lib/shared";

const tones = ["bg-tint", "bg-[#f3e4df]"];

function initials(name: string): string {
  const words = name.replace(/^dr\.?\s+/i, "").split(/\s+/).filter(Boolean);
  return words.slice(0, 2).map((word) => word.charAt(0).toUpperCase()).join("");
}

export async function Team({ doctors, phone }: { doctors: ClinicDoctor[]; phone: ClinicPhone | undefined }) {
  const locale = await pageLocale();
  const t = (await pageMessages()).site.team;
  return (
    <section className="px-6 py-20 lg:px-[9vw] lg:py-28" id="echipa">
      <p className="text-[10px] font-bold tracking-[.17em] text-muted"><span className="text-accent">02</span> &nbsp; {t.eyebrow}</p>
      <div className="mt-9 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <h2 className="text-4xl leading-tight tracking-[-.04em] sm:text-5xl">{t.title[0]}<br /><span className="text-accent">{t.title[1]}</span></h2>
        <p className="max-w-xs text-sm leading-6 text-muted">{t.intro}</p>
      </div>
      <div className={`mt-10 grid gap-5 ${doctors.length > 1 ? "md:grid-cols-2" : "md:max-w-xl"}`}>
        {doctors.map((doctor, index) => (
          <article key={doctor.id}>
            <div className={`relative grid aspect-[1.18] place-items-center overflow-hidden ${tones[index % tones.length]}`}>
              <span className="absolute right-[14%] top-[12%] size-44 rounded-full bg-white/50" />
              <span className="relative grid h-48 w-36 place-items-center rounded-t-[48%] bg-white/50 text-5xl tracking-tight text-clinic">{initials(doctor.name)}</span>
              <span className="absolute bottom-4 left-5 text-4xl text-clinic/50">✳</span>
            </div>
            <div className="flex justify-between gap-4 pt-4"><div><h3 className="font-semibold">{doctor.name}</h3><p className="mt-1 text-xs text-muted">{doctor.role[locale]}</p></div>{phone && <a className="grid size-9 shrink-0 place-items-center rounded-full border border-clinic/20 text-clinic" href={`tel:${phone.tel}`} aria-label={t.call}>↗</a>}</div>
          </article>
        ))}
      </div>
    </section>
  );
}
